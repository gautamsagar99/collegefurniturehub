
export enum Condition {
  LIKE_NEW = 'Like New',
  GOOD = 'Good',
  FAIR = 'Fair',
  NEEDS_LOVE = 'Needs Love'
}

export enum Category {
  SEATING = 'Seating',
  TABLES = 'Tables',
  STORAGE = 'Storage',
  BEDDING = 'Bedding',
  LIGHTING = 'Lighting',
  DECOR = 'Decor',
  MISC = 'Miscellaneous'
}

export interface University {
  id: string;
  name: string;
  location: string;
  logo: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  universityId: string;
  avatar?: string;
}

export interface FurnitureItem {
  id: string;
  universityId: string;
  userId: string; // Link to User
  title: string;
  description: string;
  condition: Condition;
  category: Category;
  imageUrl: string;
  createdAt: number;
  ownerName: string; // Display name
  isAvailable: boolean;
  reusedCount: number;
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  itemId: string;
  itemTitle: string;
  itemImage: string;
  participants: string[]; // Array of user IDs
  messages: Message[];
  lastMessageAt: number;
}

export type ViewState = 'landing' | 'auth' | 'browse' | 'create' | 'detail' | 'chat';

export interface GeneratedListingData {
  title: string;
  description: string;
  condition: Condition;
  category: Category;
}