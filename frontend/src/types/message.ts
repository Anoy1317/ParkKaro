export interface MessagingContact {
  userId: string;
  name: string;
  email: string;
  role: 'DRIVER' | 'HOST' | 'ADMIN' | string;
  existingConversationId?: string;
}

export interface Conversation {
  conversationId: string;
  participants: string[];
  participant1?: string;
  participant2?: string;
  participantNames?: Record<string, string>;
  participantRoles?: Record<string, string>;
  listingId?: string;
  bookingId?: string;
  listingTitle?: string;
  lastMessageAt: string;
  lastMessagePreview: string;
  unreadCount?: number;
  createdAt?: string;
}

export interface ChatMessage {
  conversationId: string;
  messageId: string;
  senderId: string;
  senderName?: string;
  content: string;
  createdAt: string;
}

export interface NotificationItem {
  notificationId: string;
  userId?: string;
  type: string;
  title: string;
  message: string;
  read?: boolean;
  isRead?: boolean;
  link?: string;
  data?: Record<string, any>;
  createdAt: string;
}