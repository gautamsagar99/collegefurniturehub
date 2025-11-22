import { supabase } from './supabaseClient';
import { User } from '../types';

/**
 * Authentication Service - Handles user registration, login, and session management
 * 
 * NOTE: For production, consider using Supabase Auth instead of password storage
 */

export const AuthService = {
  /**
   * Register a new user
   */
  async register(
    email: string,
    password: string,
    name: string,
    universityId: string
  ): Promise<{ user: User | null; error: string | null }> {
    try {
      // Validate input
      if (!email || !password || !name || !universityId) {
        return { user: null, error: 'All fields are required' };
      }

      if (password.length < 6) {
        return { user: null, error: 'Password must be at least 6 characters' };
      }

      if (!email.includes('@')) {
        return { user: null, error: 'Please enter a valid email address' };
      }

      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle();

      if (existingUser) {
        return { user: null, error: 'Email already registered' };
      }

      // Create avatar URL
      const avatarUrl = `https://api.dicebear.com/7.x/initials/svg?seed=${name}`;

      // Insert new user
      const { data, error } = await supabase
        .from('profiles')
        .insert([{
          email,
          password, // NOTE: In production, use Supabase Auth for hashing
          name,
          university_id: universityId,
          avatar_url: avatarUrl
        }])
        .select()
        .single();

      if (error) {
        console.error('Registration error:', error);
        return { user: null, error: 'Registration failed. Please try again.' };
      }

      if (!data) {
        return { user: null, error: 'Registration failed. Please try again.' };
      }

      return {
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          universityId: data.university_id,
          avatar: data.avatar_url
        },
        error: null
      };
    } catch (error) {
      console.error('Unexpected registration error:', error);
      return { user: null, error: 'An unexpected error occurred' };
    }
  },

  /**
   * Login user with email and password
   */
  async login(
    email: string,
    password: string
  ): Promise<{ user: User | null; error: string | null }> {
    try {
      if (!email || !password) {
        return { user: null, error: 'Email and password are required' };
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .maybeSingle();

      if (error) {
        console.error('Login error:', error);
        return { user: null, error: 'Login failed. Please check your credentials.' };
      }

      if (!data) {
        return { user: null, error: 'Invalid email or password' };
      }

      return {
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          universityId: data.university_id,
          avatar: data.avatar_url
        },
        error: null
      };
    } catch (error) {
      console.error('Unexpected login error:', error);
      return { user: null, error: 'An unexpected error occurred' };
    }
  },

  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<User | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error || !data) return null;

      return {
        id: data.id,
        name: data.name,
        email: data.email,
        universityId: data.university_id,
        avatar: data.avatar_url
      };
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  },

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    updates: Partial<{ name: string; bio: string; phone: string; avatar_url: string }>
  ): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'Failed to update profile' };
    }
  },

  /**
   * Get all users from a specific university
   */
  async getUsersByUniversity(universityId: string): Promise<User[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('university_id', universityId);

      if (error || !data) return [];

      return data.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        universityId: user.university_id,
        avatar: user.avatar_url
      }));
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  },

  /**
   * Delete user account
   */
  async deleteAccount(userId: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, error: null };
    } catch (error) {
      console.error('Error deleting account:', error);
      return { success: false, error: 'Failed to delete account' };
    }
  }
};
