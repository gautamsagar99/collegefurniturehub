import { supabase } from './supabaseClient';
import { Conversation, Message } from '../types';

/**
 * Chat/Messaging Service - Manages conversations and messages between users
 */
export const ChatService = {
  /**
   * Create a new conversation for an item
   */
  async createConversation(
    itemId: string,
    itemTitle: string,
    itemImage: string,
    buyerId: string,
    sellerId: string
  ): Promise<{ conversationId: string | null; error: string | null }> {
    try {
      // Check if conversation already exists
      const { data: existingConversation } = await supabase
        .from('conversations')
        .select('id')
        .eq('item_id', itemId)
        .maybeSingle();

      if (existingConversation) {
        // Check if both participants are already there
        const { data: participants } = await supabase
          .from('conversation_participants')
          .select('user_id')
          .eq('conversation_id', existingConversation.id);

        const participantIds = participants?.map(p => p.user_id) || [];
        if (participantIds.includes(buyerId)) {
          return { conversationId: existingConversation.id, error: null };
        }
      }

      // Create conversation
      const { data: convData, error: convError } = await supabase
        .from('conversations')
        .insert([{
          item_id: itemId,
          item_title: itemTitle,
          item_image: itemImage,
          last_message_at: Date.now()
        }])
        .select()
        .single();

      if (convError || !convData) {
        return { conversationId: null, error: convError?.message || 'Failed to create conversation' };
      }

      // Add participants
      const { error: partError } = await supabase
        .from('conversation_participants')
        .insert([
          { conversation_id: convData.id, user_id: buyerId },
          { conversation_id: convData.id, user_id: sellerId }
        ]);

      if (partError) {
        console.warn('Error adding participants:', partError);
      }

      return { conversationId: convData.id, error: null };
    } catch (error) {
      console.error('Unexpected error creating conversation:', error);
      return { conversationId: null, error: 'An unexpected error occurred' };
    }
  },

  /**
   * Get all conversations for a user
   */
  async getConversations(userId: string): Promise<Conversation[]> {
    try {
      if (!userId) return [];

      // Get conversation IDs where user is a participant
      const { data: userConvs, error: ucError } = await supabase
        .from('conversation_participants')
        .select('conversation_id')
        .eq('user_id', userId);

      if (ucError || !userConvs || userConvs.length === 0) {
        return [];
      }

      const convIds = userConvs.map(uc => uc.conversation_id);

      // Get conversation details
      const { data: convs, error: cError } = await supabase
        .from('conversations')
        .select('*')
        .in('id', convIds)
        .order('last_message_at', { ascending: false });

      if (cError || !convs) {
        return [];
      }

      const conversations: Conversation[] = [];

      for (const conv of convs) {
        // Get participants
        const { data: partData } = await supabase
          .from('conversation_participants')
          .select('user_id')
          .eq('conversation_id', conv.id);

        const participants = partData?.map(p => p.user_id) || [];

        // Get last message
        const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', conv.id)
          .order('timestamp', { ascending: false })
          .limit(1);

        const messages = msgs?.map(m => ({
          id: m.id,
          senderId: m.sender_id,
          text: m.text,
          timestamp: m.timestamp
        })) || [];

        conversations.push({
          id: conv.id,
          itemId: conv.item_id,
          itemTitle: conv.item_title,
          itemImage: conv.item_image,
          participants,
          messages,
          lastMessageAt: conv.last_message_at
        });
      }

      return conversations;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  },

  /**
   * Get single conversation
   */
  async getConversation(conversationId: string): Promise<Conversation | null> {
    try {
      const { data: conv, error: convError } = await supabase
        .from('conversations')
        .select('*')
        .eq('id', conversationId)
        .maybeSingle();

      if (convError || !conv) {
        return null;
      }

      // Get participants
      const { data: partData } = await supabase
        .from('conversation_participants')
        .select('user_id')
        .eq('conversation_id', conversationId);

      const participants = partData?.map(p => p.user_id) || [];

      // Get messages
      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('timestamp', { ascending: true });

      const messages = msgs?.map(m => ({
        id: m.id,
        senderId: m.sender_id,
        text: m.text,
        timestamp: m.timestamp
      })) || [];

      return {
        id: conv.id,
        itemId: conv.item_id,
        itemTitle: conv.item_title,
        itemImage: conv.item_image,
        participants,
        messages,
        lastMessageAt: conv.last_message_at
      };
    } catch (error) {
      console.error('Error fetching conversation:', error);
      return null;
    }
  },

  /**
   * Get messages for a conversation
   */
  async getMessages(conversationId: string): Promise<Message[]> {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('timestamp', { ascending: true });

      if (error || !data) {
        return [];
      }

      return data.map(m => ({
        id: m.id,
        senderId: m.sender_id,
        text: m.text,
        timestamp: m.timestamp
      }));
    } catch (error) {
      console.error('Error fetching messages:', error);
      return [];
    }
  },

  /**
   * Send a message
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    text: string
  ): Promise<{ success: boolean; messageId?: string; error: string | null }> {
    try {
      const timestamp = Date.now();

      const { data, error } = await supabase
        .from('messages')
        .insert([{
          conversation_id: conversationId,
          sender_id: senderId,
          text,
          timestamp
        }])
        .select()
        .single();

      if (error || !data) {
        return { success: false, error: error?.message || 'Failed to send message' };
      }

      // Update conversation last message timestamp
      try {
        await supabase
          .from('conversations')
          .update({ last_message_at: timestamp, updated_at: new Date().toISOString() })
          .eq('id', conversationId);
      } catch (err) {
        console.warn('Could not update conversation timestamp:', err);
      }

      return { success: true, messageId: data.id, error: null };
    } catch (error) {
      console.error('Unexpected error sending message:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  },

  /**
   * Delete a conversation
   */
  async deleteConversation(conversationId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('conversations')
        .delete()
        .eq('id', conversationId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error deleting conversation:', error);
      return { success: false, error: 'Failed to delete conversation' };
    }
  },

  /**
   * Get all participants in a conversation
   */
  async getParticipants(conversationId: string): Promise<string[]> {
    try {
      const { data, error } = await supabase
        .from('conversation_participants')
        .select('user_id')
        .eq('conversation_id', conversationId);

      if (error || !data) {
        return [];
      }

      return data.map(p => p.user_id);
    } catch (error) {
      console.error('Error fetching participants:', error);
      return [];
    }
  }
};
