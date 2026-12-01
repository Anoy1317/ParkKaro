import { randomUUID as uuidv4 } from 'node:crypto';
import {
  conversationRepository,
  messagingUserRepository,
  ChatUserRecord,
} from '../repositories/conversationRepository';
import { messageRepository } from '../repositories/messageRepository';
import { notificationRepository } from '../repositories/notificationRepository';
import { parkingRepository } from '../repositories/parkingRepository';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';
import { NotFoundError, ForbiddenError, ValidationError } from '../utils/errors';

export interface EnrichedConversation extends Conversation {
  participantNames: Record<string, string>;
  participantRoles: Record<string, string>;
  listingTitle?: string;
}

export interface MessagingContact {
  userId: string;
  name: string;
  email: string;
  role: 'DRIVER' | 'HOST' | 'ADMIN' | string;
  existingConversationId?: string;
}

/**
 * RBAC Messaging Matrix:
 * - DRIVER <-> HOST, ADMIN
 * - HOST   <-> DRIVER, ADMIN
 * - ADMIN  <-> DRIVER, HOST, ADMIN
 */
function canRolesMessage(senderRole?: string, targetRole?: string): boolean {
  const s = (senderRole || '').toUpperCase();
  const t = (targetRole || '').toUpperCase();
  if (s === 'ADMIN' || t === 'ADMIN') return true;
  if (s === 'DRIVER' && t === 'HOST') return true;
  if (s === 'HOST' && t === 'DRIVER') return true;
  return false;
}

export class MessagingService {
  /**
   * List all active users the authenticated user is allowed to message by RBAC.
   */
  async listAvailableContacts(userId: string): Promise<MessagingContact[]> {
    const [currentUser, allUsers, existingConvs] = await Promise.all([
      messagingUserRepository.findById(userId),
      messagingUserRepository.listAllUsers(),
      conversationRepository.findByUser(userId),
    ]);

    if (!currentUser) {
      throw new NotFoundError('User', userId);
    }

    const convByOtherId = new Map<string, string>();
    for (const c of existingConvs) {
      const otherId =
        c.participant1 === userId
          ? c.participant2
          : c.participant2 === userId
          ? c.participant1
          : c.participants.find((p) => p !== userId);
      if (otherId) convByOtherId.set(otherId, c.conversationId);
    }

    const contacts: MessagingContact[] = allUsers
      .filter((u) => {
        if (!u || !u.userId || u.userId === userId) return false;
        if (u.status && u.status.toUpperCase() === 'SUSPENDED') return false;
        return canRolesMessage(currentUser.role, u.role);
      })
      .map((u) => ({
        userId: u.userId,
        name: u.name || u.email,
        email: u.email,
        role: (u.role || 'DRIVER').toUpperCase(),
        existingConversationId: convByOtherId.get(u.userId),
      }));

    // Sort: Admin/Support first, then Hosts, then Drivers, alphabetically within each role
    const roleOrder: Record<string, number> = { ADMIN: 0, HOST: 1, DRIVER: 2 };
    contacts.sort((a, b) => {
      const ra = roleOrder[a.role] ?? 9;
      const rb = roleOrder[b.role] ?? 9;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });

    return contacts;
  }

  /**
   * Get or create a conversation between two users (idempotent + RBAC enforced).
   */
  async getOrCreateConversation(
    userId: string,
    otherUserId: string,
    listingId?: string,
    bookingId?: string
  ): Promise<EnrichedConversation> {
    if (userId === otherUserId) {
      throw new ValidationError('You cannot start a conversation with yourself');
    }

    const [sender, target] = await Promise.all([
      messagingUserRepository.findById(userId),
      messagingUserRepository.findById(otherUserId),
    ]);

    if (!sender) {
      throw new NotFoundError('User', userId);
    }
    if (!target) {
      throw new NotFoundError('Recipient user', otherUserId);
    }
    if (target.status && target.status.toUpperCase() === 'SUSPENDED') {
      throw new ForbiddenError('This user account is suspended and cannot receive messages');
    }
    if (!canRolesMessage(sender.role, target.role)) {
      throw new ForbiddenError(
        `Role policy prohibits direct messaging between ${sender.role} and ${target.role} accounts`
      );
    }

    // Check if conversation already exists (either direction)
    const existing = await conversationRepository.findByUser(userId);
    const found = existing.find(
      (c) =>
        (c.participant1 === userId && c.participant2 === otherUserId) ||
        (c.participant1 === otherUserId && c.participant2 === userId) ||
        (Array.isArray(c.participants) &&
          c.participants.includes(userId) &&
          c.participants.includes(otherUserId))
    );
    if (found) {
      return this.enrichConversation(found);
    }

    const conversationId = `conv_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    const timestamp = new Date().toISOString();

    const conversation: Conversation = {
      conversationId,
      participants: [userId, otherUserId],
      participant1: userId,
      participant2: otherUserId,
      listingId,
      bookingId,
      lastMessageAt: timestamp,
      lastMessagePreview: '',
      createdAt: timestamp,
    };

    const created = await conversationRepository.create(conversation);
    return this.enrichConversation(created);
  }

  /**
   * Get a conversation by ID with participant authorization.
   */
  async getConversation(conversationId: string, userId: string): Promise<EnrichedConversation> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new NotFoundError('Conversation', conversationId);
    }
    this.assertParticipant(conversation, userId);
    return this.enrichConversation(conversation);
  }

  /**
   * List all conversations for the authenticated user, enriched with participant names & roles.
   */
  async listConversations(userId: string): Promise<EnrichedConversation[]> {
    const conversations = await conversationRepository.findByUser(userId);
    if (conversations.length === 0) return [];

    const allUsers = await messagingUserRepository.listAllUsers();
    const userMap = new Map<string, ChatUserRecord>();
    for (const u of allUsers) {
      if (u?.userId) userMap.set(u.userId, u);
    }

    return Promise.all(
      conversations.map((conv) => this.enrichConversation(conv, userMap))
    );
  }

  /**
   * Send a message in a conversation. Sender must be a participant and allowed by RBAC.
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    content: string
  ): Promise<Message> {
    if (!content || content.trim().length === 0) {
      throw new ValidationError('Message content cannot be empty');
    }
    if (content.length > 2000) {
      throw new ValidationError('Message cannot exceed 2000 characters');
    }

    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new NotFoundError('Conversation', conversationId);
    }
    this.assertParticipant(conversation, senderId);

    const recipientId = this.getOtherParticipantId(conversation, senderId);
    const [sender, recipient] = await Promise.all([
      messagingUserRepository.findById(senderId),
      recipientId ? messagingUserRepository.findById(recipientId) : Promise.resolve(null),
    ]);

    if (sender && recipient && !canRolesMessage(sender.role, recipient.role)) {
      throw new ForbiddenError(
        `Role policy prohibits messaging between ${sender.role} and ${recipient.role}`
      );
    }

    const trimmed = content.trim();
    const timestamp = new Date().toISOString();
    const messageId = `${timestamp}#${uuidv4()}`;

    const message: Message = {
      conversationId,
      messageId,
      senderId,
      content: trimmed,
      createdAt: timestamp,
    };

    await messageRepository.create(message);

    // Update conversation preview
    const preview = trimmed.length > 80 ? trimmed.substring(0, 80) + '…' : trimmed;
    await conversationRepository.updateLastMessage(conversationId, preview, timestamp);

    // Notify recipient
    if (recipientId) {
      try {
        await notificationRepository.create({
          userId: recipientId,
          type: 'NEW_MESSAGE',
          title: `New Message from ${sender?.name || 'ParkKaro User'}`,
          message: preview,
          data: { conversationId, senderId },
        });
      } catch {
        // Non-critical
      }
    }

    return message;
  }

  /**
   * Get messages for a conversation. Caller must be a participant.
   */
  async getMessages(
    conversationId: string,
    userId: string,
    limit = 100
  ): Promise<Message[]> {
    const conversation = await conversationRepository.findById(conversationId);
    if (!conversation) {
      throw new NotFoundError('Conversation', conversationId);
    }
    this.assertParticipant(conversation, userId);
    return messageRepository.findByConversationId(conversationId, limit);
  }

  private getOtherParticipantId(conversation: Conversation, userId: string): string | undefined {
    if (conversation.participant1 === userId) return conversation.participant2;
    if (conversation.participant2 === userId) return conversation.participant1;
    return (conversation.participants || []).find((p) => p !== userId);
  }

  private async enrichConversation(
    conversation: Conversation,
    userMap?: Map<string, ChatUserRecord>
  ): Promise<EnrichedConversation> {
    const ids = Array.from(
      new Set([
        ...(conversation.participants || []),
        conversation.participant1,
        conversation.participant2,
      ].filter(Boolean))
    );

    const participantNames: Record<string, string> = {};
    const participantRoles: Record<string, string> = {};

    for (const pid of ids) {
      const userRecord = userMap
        ? userMap.get(pid)
        : await messagingUserRepository.findById(pid);
      if (userRecord) {
        participantNames[pid] = userRecord.name || userRecord.email || 'User';
        participantRoles[pid] = (userRecord.role || 'DRIVER').toUpperCase();
      } else {
        participantNames[pid] = 'ParkKaro User';
        participantRoles[pid] = 'USER';
      }
    }

    let listingTitle: string | undefined;
    if (conversation.listingId) {
      try {
        const listing = await parkingRepository.findById(conversation.listingId);
        if (listing?.title) listingTitle = listing.title;
      } catch {
        // Non-critical
      }
    }

    if (!listingTitle) {
      const hasAdmin = Object.values(participantRoles).includes('ADMIN');
      listingTitle = hasAdmin ? 'Admin Support Chat' : 'Direct Parking Chat';
    }

    return {
      ...conversation,
      participants: ids,
      participantNames,
      participantRoles,
      listingTitle,
    };
  }

  /**
   * Assert that userId is a participant in the conversation.
   */
  private assertParticipant(conversation: Conversation, userId: string): void {
    const isMember =
      conversation.participant1 === userId ||
      conversation.participant2 === userId ||
      (Array.isArray(conversation.participants) && conversation.participants.includes(userId));

    if (!isMember) {
      throw new ForbiddenError('You are not a participant in this conversation');
    }
  }
}

export const messagingService = new MessagingService();