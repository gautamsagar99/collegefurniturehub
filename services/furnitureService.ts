import { supabase } from './supabaseClient';
import { FurnitureItem, Condition, Category } from '../types';

/**
 * Furniture/Items Service - Manages furniture items and related operations
 */
export const FurnitureService = {
  /**
   * Get all items for a university
   */
  async getItemsByUniversity(
    universityId: string,
    options?: { category?: Category; condition?: Condition; sortBy?: 'newest' | 'popular' | 'reused' }
  ): Promise<FurnitureItem[]> {
    try {
      let query = supabase
        .from('items')
        .select('*')
        .eq('university_id', universityId)
        .eq('is_available', true);

      if (options?.category) {
        query = query.eq('category', options.category);
      }

      if (options?.condition) {
        query = query.eq('condition', options.condition);
      }

      // Sort
      if (options?.sortBy === 'popular') {
        query = query.order('views_count', { ascending: false });
      } else if (options?.sortBy === 'reused') {
        query = query.order('reused_count', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching items:', error);
        return [];
      }

      return (data || []).map(item => ({
        id: item.id,
        universityId: item.university_id,
        userId: item.user_id,
        title: item.title,
        description: item.description,
        condition: item.condition as Condition,
        category: item.category as Category,
        imageUrl: item.image_url,
        createdAt: new Date(item.created_at).getTime(),
        ownerName: item.owner_name,
        isAvailable: item.is_available,
        reusedCount: item.reused_count || 0
      }));
    } catch (error) {
      console.error('Unexpected error fetching items:', error);
      return [];
    }
  },

  /**
   * Get single item by ID
   */
  async getItemById(itemId: string): Promise<FurnitureItem | null> {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('id', itemId)
        .maybeSingle();

      if (error || !data) return null;

      // Increment view count
      try {
        await supabase
          .from('items')
          .update({ views_count: (data.views_count || 0) + 1 })
          .eq('id', itemId);
      } catch (err) {
        console.warn('Could not update view count:', err);
      }

      return {
        id: data.id,
        universityId: data.university_id,
        userId: data.user_id,
        title: data.title,
        description: data.description,
        condition: data.condition as Condition,
        category: data.category as Category,
        imageUrl: data.image_url,
        createdAt: new Date(data.created_at).getTime(),
        ownerName: data.owner_name,
        isAvailable: data.is_available,
        reusedCount: data.reused_count || 0
      };
    } catch (error) {
      console.error('Error fetching item:', error);
      return null;
    }
  },

  /**
   * Get items posted by a specific user
   */
  async getItemsByUser(userId: string): Promise<FurnitureItem[]> {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching user items:', error);
        return [];
      }

      return (data || []).map(item => ({
        id: item.id,
        universityId: item.university_id,
        userId: item.user_id,
        title: item.title,
        description: item.description,
        condition: item.condition as Condition,
        category: item.category as Category,
        imageUrl: item.image_url,
        createdAt: new Date(item.created_at).getTime(),
        ownerName: item.owner_name,
        isAvailable: item.is_available,
        reusedCount: item.reused_count || 0
      }));
    } catch (error) {
      console.error('Unexpected error fetching user items:', error);
      return [];
    }
  },

  /**
   * Create a new furniture item
   */
  async createItem(
    universityId: string,
    userId: string,
    title: string,
    description: string,
    condition: Condition,
    category: Category,
    imageUrl: string,
    ownerName: string,
    price?: number,
    location?: string
  ): Promise<{ success: boolean; itemId?: string; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('items')
        .insert([{
          university_id: universityId,
          user_id: userId,
          title,
          description,
          condition,
          category,
          image_url: imageUrl,
          owner_name: ownerName,
          price: price || null,
          location: location || null,
          is_available: true,
          reused_count: 0,
          views_count: 0
        }])
        .select()
        .single();

      if (error) {
        console.error('Error creating item:', error);
        return { success: false, error: error.message };
      }

      return { success: true, itemId: data.id, error: null };
    } catch (error) {
      console.error('Unexpected error creating item:', error);
      return { success: false, error: 'Failed to create item' };
    }
  },

  /**
   * Update furniture item
   */
  async updateItem(
    itemId: string,
    updates: Partial<FurnitureItem>
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const updateData: any = {};

      if (updates.title) updateData.title = updates.title;
      if (updates.description) updateData.description = updates.description;
      if (updates.condition) updateData.condition = updates.condition;
      if (updates.category) updateData.category = updates.category;
      if (updates.imageUrl) updateData.image_url = updates.imageUrl;
      if (typeof updates.isAvailable === 'boolean') updateData.is_available = updates.isAvailable;
      if (typeof updates.reusedCount === 'number') updateData.reused_count = updates.reusedCount;

      updateData.updated_at = new Date().toISOString();

      const { error } = await supabase
        .from('items')
        .update(updateData)
        .eq('id', itemId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error updating item:', error);
      return { success: false, error: 'Failed to update item' };
    }
  },

  /**
   * Delete furniture item
   */
  async deleteItem(itemId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('items')
        .delete()
        .eq('id', itemId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error deleting item:', error);
      return { success: false, error: 'Failed to delete item' };
    }
  },

  /**
   * Mark item as unavailable
   */
  async markItemUnavailable(itemId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('items')
        .update({ is_available: false, updated_at: new Date().toISOString() })
        .eq('id', itemId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error marking item unavailable:', error);
      return { success: false, error: 'Failed to update item' };
    }
  },

  /**
   * Increment reused count for an item
   */
  async incrementReusedCount(itemId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const item = await supabase
        .from('items')
        .select('reused_count')
        .eq('id', itemId)
        .maybeSingle();

      const currentCount = item.data?.reused_count || 0;

      const { error } = await supabase
        .from('items')
        .update({ reused_count: currentCount + 1, updated_at: new Date().toISOString() })
        .eq('id', itemId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error incrementing reused count:', error);
      return { success: false, error: 'Failed to update count' };
    }
  },

  /**
   * Search items by keyword
   */
  async searchItems(universityId: string, keyword: string): Promise<FurnitureItem[]> {
    try {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .eq('university_id', universityId)
        .eq('is_available', true)
        .or(`title.ilike.%${keyword}%,description.ilike.%${keyword}%`)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error searching items:', error);
        return [];
      }

      return (data || []).map(item => ({
        id: item.id,
        universityId: item.university_id,
        userId: item.user_id,
        title: item.title,
        description: item.description,
        condition: item.condition as Condition,
        category: item.category as Category,
        imageUrl: item.image_url,
        createdAt: new Date(item.created_at).getTime(),
        ownerName: item.owner_name,
        isAvailable: item.is_available,
        reusedCount: item.reused_count || 0
      }));
    } catch (error) {
      console.error('Unexpected error searching items:', error);
      return [];
    }
  },

  /**
   * Upload image to Supabase storage
   */
  async uploadImage(file: File, universityId: string): Promise<{ url: string | null; error: string | null }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`;
      const filePath = `${universityId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('furniture-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (uploadError) {
        console.warn('Error uploading image:', uploadError);
        return { url: null, error: uploadError.message };
      }

      const { data } = supabase.storage
        .from('furniture-images')
        .getPublicUrl(filePath);

      return { url: data.publicUrl, error: null };
    } catch (error) {
      console.error('Unexpected error uploading image:', error);
      return { url: null, error: 'Failed to upload image' };
    }
  }
};
