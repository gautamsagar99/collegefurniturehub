
import { supabase } from './supabaseClient';
import { University, User, FurnitureItem, Conversation, Message, Condition, Category } from '../types';
import { UNIVERSITIES, MOCK_ITEMS } from '../constants';
import { AuthService } from './authService';
import { UniversityService } from './universityService';
import { FurnitureService } from './furnitureService';
import { ChatService } from './chatService';

/**
 * Legacy Database Service - For backwards compatibility
 * This file re-exports from the modular services for a smooth transition
 */

// --- Universities ---

export const getUniversities = async (): Promise<University[]> => {
  return UniversityService.getAllUniversities();
};

export const registerUniversity = async (uni: University): Promise<boolean> => {
  const result = await UniversityService.addUniversity(uni.id, uni.name, uni.location, uni.logo);
  return result.success;
};

// --- Users (Profiles) ---

export const loginOrRegister = async (
  email: string,
  password: string,
  name: string,
  universityId: string,
  isLogin: boolean
): Promise<User | null> => {
  try {
    let result;
    if (isLogin) {
      result = await AuthService.login(email, password);
    } else {
      result = await AuthService.register(email, password, name, universityId);
    }
    return result.user || null;
  } catch (e) {
    console.error("Auth error:", e);
    return null;
  }
};

// --- Items ---

export const uploadImage = async (file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('furniture-images')
      .upload(filePath, file);

    if (uploadError) {
      console.warn('Error uploading image:', uploadError);
      return 'https://picsum.photos/400/300?random=' + Math.random();
    }

    const { data } = supabase.storage
      .from('furniture-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (e) {
    console.error("Upload exception:", e);
    return 'https://picsum.photos/400/300?random=' + Math.random();
  }
};

export const createItem = async (item: FurnitureItem): Promise<boolean> => {
  const result = await FurnitureService.createItem(
    item.universityId,
    item.userId,
    item.title,
    item.description,
    item.condition,
    item.category,
    item.imageUrl,
    item.ownerName
  );
  return result.success;
};

export const getItems = async (universityId: string): Promise<FurnitureItem[]> => {
  return FurnitureService.getItemsByUniversity(universityId);
};

// --- Chat ---

export const createConversation = async (itemId: string, itemTitle: string, itemImage: string, participants: string[]): Promise<string | null> => {
  if (participants.length < 2) return null;
  
  const result = await ChatService.createConversation(
    itemId,
    itemTitle,
    itemImage,
    participants[0],
    participants[1]
  );
  return result.conversationId;
};

export const getConversations = async (userId: string): Promise<Conversation[]> => {
  return ChatService.getConversations(userId);
};

export const getMessages = async (conversationId: string): Promise<Message[]> => {
  return ChatService.getMessages(conversationId);
};

export const sendMessage = async (conversationId: string, senderId: string, text: string): Promise<Message | null> => {
  const result = await ChatService.sendMessage(conversationId, senderId, text);
  if (result.success && result.messageId) {
    return {
      id: result.messageId,
      senderId,
      text,
      timestamp: Date.now()
    };
  }
  return null;
};
