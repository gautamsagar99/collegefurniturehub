import { supabase } from './supabaseClient';
import { University } from '../types';

/**
 * University Service - Manages university data
 */
export const UniversityService = {
  /**
   * Get all universities
   */
  async getAllUniversities(): Promise<University[]> {
    try {
      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching universities:', error);
        return [];
      }

      return (data || []).map(uni => ({
        id: uni.id,
        name: uni.name,
        location: uni.location,
        logo: uni.logo
      }));
    } catch (error) {
      console.error('Unexpected error fetching universities:', error);
      return [];
    }
  },

  /**
   * Get university by ID
   */
  async getUniversity(universityId: string): Promise<University | null> {
    try {
      const { data, error } = await supabase
        .from('universities')
        .select('*')
        .eq('id', universityId)
        .maybeSingle();

      if (error || !data) return null;

      return {
        id: data.id,
        name: data.name,
        location: data.location,
        logo: data.logo
      };
    } catch (error) {
      console.error('Error fetching university:', error);
      return null;
    }
  },

  /**
   * Add new university (admin only in production)
   */
  async addUniversity(
    id: string,
    name: string,
    location: string,
    logo: string
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('universities')
        .insert([{ id, name, location, logo }]);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error adding university:', error);
      return { success: false, error: 'Failed to add university' };
    }
  },

  /**
   * Update university
   */
  async updateUniversity(
    universityId: string,
    updates: Partial<{ name: string; location: string; logo: string }>
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('universities')
        .update(updates)
        .eq('id', universityId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error updating university:', error);
      return { success: false, error: 'Failed to update university' };
    }
  },

  /**
   * Get university statistics
   */
  async getUniversityStats(universityId: string): Promise<{
    totalUsers: number;
    totalItems: number;
    availableItems: number;
  } | null> {
    try {
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('university_id', universityId);

      const { count: itemCount } = await supabase
        .from('items')
        .select('*', { count: 'exact', head: true })
        .eq('university_id', universityId);

      const { count: availableCount } = await supabase
        .from('items')
        .select('*', { count: 'exact', head: true })
        .eq('university_id', universityId)
        .eq('is_available', true);

      return {
        totalUsers: userCount || 0,
        totalItems: itemCount || 0,
        availableItems: availableCount || 0
      };
    } catch (error) {
      console.error('Error fetching university stats:', error);
      return null;
    }
  }
};
