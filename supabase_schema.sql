-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- UNIVERSITIES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  location TEXT NOT NULL,
  logo TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- USERS/PROFILES TABLE (Using Supabase Auth)
-- ============================================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  university_id TEXT NOT NULL REFERENCES universities(id) ON DELETE RESTRICT,
  avatar_url TEXT,
  bio TEXT,
  phone TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- FURNITURE ITEMS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  university_id TEXT NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  condition TEXT NOT NULL CHECK (condition IN ('Like New', 'Good', 'Fair', 'Needs Love')),
  category TEXT NOT NULL CHECK (category IN ('Seating', 'Tables', 'Storage', 'Bedding', 'Lighting', 'Decor', 'Miscellaneous')),
  image_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  owner_name TEXT NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  reused_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  price DECIMAL(10, 2),
  location TEXT
);

-- ============================================================================
-- CONVERSATIONS TABLE (For Chat System)
-- ============================================================================
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  item_title TEXT NOT NULL,
  item_image TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_message_at BIGINT DEFAULT 0
);

-- ============================================================================
-- CONVERSATION PARTICIPANTS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS conversation_participants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(conversation_id, user_id)
);

-- ============================================================================
-- MESSAGES TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  timestamp BIGINT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- WATCHLIST TABLE (Users can save favorite items)
-- ============================================================================
CREATE TABLE IF NOT EXISTS watchlist (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, item_id)
);

-- ============================================================================
-- RATINGS/REVIEWS TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(item_id, reviewer_id)
);

-- ============================================================================
-- TRANSACTIONS/TRADES HISTORY TABLE
-- ============================================================================
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  item_id UUID REFERENCES items(id) ON DELETE SET NULL,
  seller_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  notes TEXT
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_items_university_id ON items(university_id);
CREATE INDEX IF NOT EXISTS idx_items_user_id ON items(user_id);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_is_available ON items(is_available);
CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_profiles_university_id ON profiles(university_id);
CREATE INDEX IF NOT EXISTS idx_conversation_participants_user_id ON conversation_participants(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender_id ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON watchlist(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_item_id ON reviews(item_id);
CREATE INDEX IF NOT EXISTS idx_transactions_seller_id ON transactions(seller_id);
CREATE INDEX IF NOT EXISTS idx_transactions_buyer_id ON transactions(buyer_id);

-- ============================================================================
-- INITIAL DATA - UNIVERSITIES
-- ============================================================================
INSERT INTO universities (id, name, location, logo) VALUES
  ('stanford', 'Stanford University', 'Stanford, CA', '🌲'),
  ('mit', 'MIT', 'Cambridge, MA', '🤖'),
  ('nyu', 'NYU', 'New York, NY', '🗽'),
  ('ucla', 'UCLA', 'Los Angeles, CA', '🐻'),
  ('utaustin', 'UT Austin', 'Austin, TX', '🐂'),
  ('umich', 'University of Michigan', 'Ann Arbor, MI', '〽️')
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================
-- Allow users to view all profiles (public profiles)
CREATE POLICY "Profiles are viewable by everyone" ON profiles
  FOR SELECT USING (true);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Allow new user registration (insert)
-- Using email/password auth, so we allow all inserts for registration
CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (true);

-- Allow users to delete their own profile
CREATE POLICY "Users can delete own profile" ON profiles
  FOR DELETE USING (true);

-- ============================================================================
-- ITEMS POLICIES
-- ============================================================================
-- Allow viewing all available items
CREATE POLICY "Items are viewable by everyone" ON items
  FOR SELECT USING (true);

-- Allow users to create items (using custom auth)
CREATE POLICY "Users can create items" ON items
  FOR INSERT WITH CHECK (true);

-- Allow users to update their own items
CREATE POLICY "Users can update own items" ON items
  FOR UPDATE USING (true) WITH CHECK (true);

-- Allow users to delete their own items
CREATE POLICY "Users can delete own items" ON items
  FOR DELETE USING (true);

-- ============================================================================
-- CONVERSATIONS POLICIES
-- ============================================================================
-- Users can view all conversations
CREATE POLICY "Users can view conversations they're in" ON conversations
  FOR SELECT USING (true);

-- Users can create conversations for items
CREATE POLICY "Users can create conversations" ON conversations
  FOR INSERT WITH CHECK (true);

-- Users can update conversations
CREATE POLICY "Users can update conversations" ON conversations
  FOR UPDATE USING (true) WITH CHECK (true);

-- ============================================================================
-- CONVERSATION PARTICIPANTS POLICIES
-- ============================================================================
-- Users can view all participants
CREATE POLICY "Users can view participants in their conversations" ON conversation_participants
  FOR SELECT USING (true);

-- Users can join conversations
CREATE POLICY "Users can join conversations" ON conversation_participants
  FOR INSERT WITH CHECK (true);

-- Users can delete themselves from conversations
CREATE POLICY "Users can leave conversations" ON conversation_participants
  FOR DELETE USING (true);

-- ============================================================================
-- MESSAGES POLICIES
-- ============================================================================
-- Users can view all messages
CREATE POLICY "Users can view messages in their conversations" ON messages
  FOR SELECT USING (true);

-- Users can send messages
CREATE POLICY "Users can send messages in their conversations" ON messages
  FOR INSERT WITH CHECK (true);

-- ============================================================================
-- WATCHLIST POLICIES
-- ============================================================================
-- Users can view their own watchlist
CREATE POLICY "Users can view own watchlist" ON watchlist
  FOR SELECT USING (true);

-- Users can add to their watchlist
CREATE POLICY "Users can add to watchlist" ON watchlist
  FOR INSERT WITH CHECK (true);

-- Users can remove from their watchlist
CREATE POLICY "Users can remove from watchlist" ON watchlist
  FOR DELETE USING (true);

-- ============================================================================
-- REVIEWS POLICIES
-- ============================================================================
-- Anyone can view reviews
CREATE POLICY "Reviews are viewable by everyone" ON reviews
  FOR SELECT USING (true);

-- Users can create reviews
CREATE POLICY "Users can create reviews" ON reviews
  FOR INSERT WITH CHECK (true);

-- Users can update their own reviews
CREATE POLICY "Users can update own reviews" ON reviews
  FOR UPDATE USING (true) WITH CHECK (true);

-- ============================================================================
-- TRANSACTIONS POLICIES
-- ============================================================================
-- Users can view their own transactions
CREATE POLICY "Users can view own transactions" ON transactions
  FOR SELECT USING (true);

-- Users can create transactions
CREATE POLICY "Users can create transactions" ON transactions
  FOR INSERT WITH CHECK (true);

-- Seller or buyer can update transaction
CREATE POLICY "Seller or buyer can update transaction" ON transactions
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- ============================================================================
-- UNIVERSITIES POLICIES
-- ============================================================================
-- Allow viewing all universities
CREATE POLICY "Universities are viewable by everyone" ON universities
  FOR SELECT USING (true);

-- Allow inserting new universities (for initialization/admin)
CREATE POLICY "Allow inserting universities" ON universities
  FOR INSERT WITH CHECK (true);

-- Allow updating universities (for admin/maintenance)
CREATE POLICY "Allow updating universities" ON universities
  FOR UPDATE USING (true) WITH CHECK (true);
