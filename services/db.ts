
import { supabase } from './supabaseClient';
import { University, User, FurnitureItem, Conversation, Message, Condition, Category } from '../types';
import { UNIVERSITIES, MOCK_ITEMS } from '../constants';

// Helper to check if the error is due to missing tables (common in fresh Supabase setups)
const isTableMissing = (error: any) => {
  return error && (
    error.code === 'PGRST205' || 
    error.code === '42P01' || 
    (error.message && error.message.includes('does not exist'))
  );
};

// --- Universities ---

export const getUniversities = async (): Promise<University[]> => {
  try {
    const { data, error } = await supabase
      .from('universities')
      .select('*');
    
    if (error) {
      if (isTableMissing(error)) {
         console.warn("⚠️ Tables missing! Please run the `supabase_schema.sql` in your Supabase SQL Editor.");
         return UNIVERSITIES; // Fallback so app doesn't crash
      }
      console.error('Supabase fetch failed (Universities):', error);
      return UNIVERSITIES;
    }
    
    // Auto-Seed: If table exists but is empty, populate it with defaults so data is permanent
    if (data && data.length === 0) {
        console.log("Universities table empty. Seeding initial data...");
        const { error: insertError } = await supabase
          .from('universities')
          .insert(UNIVERSITIES);
        
        if (!insertError) {
          return UNIVERSITIES;
        }
    }

    return data as University[];
  } catch (e) {
    console.error("Unexpected error fetching universities:", e);
    return UNIVERSITIES;
  }
};

export const registerUniversity = async (uni: University): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('universities')
      .insert([uni]);
    
    if (error) {
      if (isTableMissing(error)) {
        alert("Database tables are missing. Please run the SQL script provided in the code.");
        return true; // Fake success for session
      }
      console.error('Error registering university:', error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Unexpected error registering university:", e);
    return false;
  }
};

// --- Users (Profiles) ---

export const loginOrRegister = async (email: string, password: string, name: string, universityId: string, isLogin: boolean): Promise<User | null> => {
  try {
    if (isLogin) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .eq('password', password) 
        .maybeSingle();
      
      if (error) {
         if (isTableMissing(error)) {
             alert("Database tables are missing. Please run the SQL script.");
             // Mock for session
             return {
                id: 'temp-user-' + Date.now(),
                name: name || 'Student User',
                email: email,
                universityId: universityId,
                avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${email}`
            };
         }
         return null;
      }
      
      if (!data) return null;
      
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        universityId: data.university_id,
        avatar: data.avatar_url
      };
    } else {
      // Register
      const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${name}`;
      
      const { data, error } = await supabase
        .from('profiles')
        .insert([{
          email,
          password,
          name,
          university_id: universityId,
          avatar_url: avatarUrl
        }])
        .select()
        .single();

      if (error) {
        if (isTableMissing(error)) {
            alert("Database tables are missing. Please run the SQL script.");
            return {
                id: 'temp-new-user-' + Date.now(),
                name: name,
                email: email,
                universityId: universityId,
                avatar: avatarUrl
            };
        }
        console.error('Registration failed:', error);
        return null;
      }

      if (!data) return null;

      return {
        id: data.id,
        name: data.name,
        email: data.email,
        universityId: data.university_id,
        avatar: data.avatar_url
      };
    }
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
      // Fallback placeholder if storage bucket not set up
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
  try {
    const { error } = await supabase
      .from('items')
      .insert([{
        id: item.id,
        university_id: item.universityId,
        user_id: item.userId,
        title: item.title,
        description: item.description,
        condition: item.condition,
        category: item.category,
        image_url: item.imageUrl,
        created_at: item.createdAt,
        owner_name: item.ownerName,
        is_available: item.isAvailable,
        reused_count: item.reusedCount
      }]);

    if (error) {
      console.error('Error creating item:', error);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Create item exception:", e);
    return false;
  }
};

export const getItems = async (universityId: string): Promise<FurnitureItem[]> => {
  try {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('university_id', universityId)
      .order('created_at', { ascending: false });

    if (error) {
      if (isTableMissing(error)) return [];
      console.error('Supabase fetch failed (Items):', error);
      return [];
    }
    
    if (!data) return [];

    return data.map((item: any) => ({
      id: item.id,
      universityId: item.university_id,
      userId: item.user_id,
      title: item.title,
      description: item.description,
      condition: item.condition as Condition,
      category: item.category as Category,
      imageUrl: item.image_url,
      createdAt: item.created_at,
      ownerName: item.owner_name,
      isAvailable: item.is_available,
      reusedCount: item.reused_count
    }));
  } catch (e) {
     console.error("Unexpected error fetching items:", e);
     return [];
  }
};

// --- Chat ---

export const createConversation = async (itemId: string, itemTitle: string, itemImage: string, participants: string[]): Promise<string | null> => {
  try {
    // 1. Create Conversation Entry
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

    if (convError) {
       console.error('Error creating conversation:', convError);
       return null;
    }
    
    if (!convData) return null;

    const conversationId = convData.id;

    // 2. Add Participants
    const participantInserts = participants.map(userId => ({
      conversation_id: conversationId,
      user_id: userId
    }));

    const { error: partError } = await supabase
      .from('conversation_participants')
      .insert(participantInserts);

    if (partError) {
      console.error('Error adding participants:', partError);
    }

    return conversationId;
  } catch (e) {
    console.error("Conversation creation exception:", e);
    return null;
  }
};

export const getConversations = async (userId: string): Promise<Conversation[]> => {
  if (!userId || userId.startsWith('temp-')) return [];

  try {
    const { data: userConvs, error: ucError } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', userId);
    
    if (ucError) {
        if (isTableMissing(ucError)) return [];
        return [];
    }
    
    if (!userConvs || userConvs.length === 0) return [];

    const convIds = userConvs.map((uc: any) => uc.conversation_id);

    if (convIds.length === 0) return [];

    const { data: convs, error: cError } = await supabase
      .from('conversations')
      .select('*')
      .in('id', convIds)
      .order('last_message_at', { ascending: false });

    if (cError || !convs) return [];

    const conversations: Conversation[] = [];
    
    for (const c of convs) {
      // Fetch last message
      const { data: msgs } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', c.id)
          .order('timestamp', { ascending: false })
          .limit(1);
        
      const lastMsg = msgs && msgs[0] ? {
        id: msgs[0].id,
        senderId: msgs[0].sender_id,
        text: msgs[0].text,
        timestamp: msgs[0].timestamp
      } : null;

      conversations.push({
        id: c.id,
        itemId: c.item_id,
        itemTitle: c.item_title,
        itemImage: c.item_image,
        participants: [], 
        messages: lastMsg ? [lastMsg] : [],
        lastMessageAt: c.last_message_at
      });
    }

    return conversations;
  } catch (e) {
      console.error("Get conversations exception:", e);
      return [];
  }
};

export const getMessages = async (conversationId: string): Promise<Message[]> => {
  if (!conversationId || conversationId.startsWith('local-')) return []; 
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('timestamp', { ascending: true });

    if (error) return [];

    return data.map((m: any) => ({
      id: m.id,
      senderId: m.sender_id,
      text: m.text,
      timestamp: m.timestamp
    }));
  } catch (e) {
      return [];
  }
};

export const sendMessage = async (conversationId: string, senderId: string, text: string): Promise<Message | null> => {
  const timestamp = Date.now();
  if (!conversationId || conversationId.startsWith('local-')) return null;

  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([{
        conversation_id: conversationId,
        sender_id: senderId,
        text: text,
        timestamp: timestamp
      }])
      .select()
      .single();

    if (error) {
      console.error('Error sending message', error);
      return null;
    }
    
    if (!data) return null;

    // Update conversation timestamp (best effort)
    await supabase
      .from('conversations')
      .update({ last_message_at: timestamp })
      .eq('id', conversationId);

    return {
      id: data.id,
      senderId: data.sender_id,
      text: data.text,
      timestamp: data.timestamp
    };
  } catch (e) {
      return null;
  }
};
