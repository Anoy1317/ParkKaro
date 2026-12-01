import { BaseRepository } from './baseRepository';
import { Conversation } from '../models/Conversation';

export interface ChatUserRecord {
  userId: string;
  name: string;
  email: string;
  phone?: string;
  role: 'DRIVER' | 'HOST' | 'ADMIN' | string;
  status?: string;
}

function isMissingIndexError(error: unknown): boolean {
  const err = error as { name?: string; code?: string; message?: string };
  return (
    (err?.name === 'ValidationException' || err?.code === 'ValidationException') &&
    /index|secondary index/i.test(err.message || '')
  );
}

export class ConversationRepository extends BaseRepository<Conversation> {
  constructor() {
    super('conversations');
  }

  async create(conversation: Conversation): Promise<Conversation> {
    return this.putItem(conversation);
  }

  async findById(conversationId: string): Promise<Conversation | null> {
    return this.getItem({ conversationId });
  }

  async findByUser(userId: string): Promise<Conversation[]> {
    let combined: Conversation[] = [];

    try {
      const [asP1, asP2] = await Promise.all([
        this.queryItems({
          IndexName: 'participant1-index',
          KeyConditionExpression: 'participant1 = :userId',
          ExpressionAttributeValues: { ':userId': userId },
          ScanIndexForward: false,
        }),
        this.queryItems({
          IndexName: 'participant2-index',
          KeyConditionExpression: 'participant2 = :userId',
          ExpressionAttributeValues: { ':userId': userId },
          ScanIndexForward: false,
        }),
      ]);
      combined = [...asP1, ...asP2];
    } catch (error) {
      if (!isMissingIndexError(error)) throw error;
    }

    // Fallback scan for local SQLite or records where index did not return all matches
    if (combined.length === 0) {
      const all = await this.scanItems();
      combined = all.filter(
        (c) =>
          c.participant1 === userId ||
          c.participant2 === userId ||
          (Array.isArray(c.participants) && c.participants.includes(userId))
      );
    }

    // Deduplicate by conversationId and sort newest first
    const seen = new Set<string>();
    const unique: Conversation[] = [];
    for (const conv of combined) {
      if (!seen.has(conv.conversationId)) {
        seen.add(conv.conversationId);
        unique.push(conv);
      }
    }

    unique.sort((a, b) => (b.lastMessageAt || '').localeCompare(a.lastMessageAt || ''));
    return unique;
  }

  async updateLastMessage(
    conversationId: string,
    preview: string,
    timestamp: string
  ): Promise<void> {
    await this.updateItem(
      { conversationId },
      'SET #lastMessagePreview = :preview, #lastMessageAt = :timestamp',
      {
        '#lastMessagePreview': 'lastMessagePreview',
        '#lastMessageAt': 'lastMessageAt',
      },
      {
        ':preview': preview,
        ':timestamp': timestamp,
      }
    );
  }
}

class MessagingUserRepository extends BaseRepository<ChatUserRecord> {
  constructor() {
    super('users');
  }

  async findById(userId: string): Promise<ChatUserRecord | null> {
    return this.getItem({ userId });
  }

  async listAllUsers(): Promise<ChatUserRecord[]> {
    return this.scanItems();
  }
}

export const conversationRepository = new ConversationRepository();
export const messagingUserRepository = new MessagingUserRepository();