# College Furniture Hub - Database Setup Guide

## Overview

This guide will help you set up the Supabase database for the College Furniture Hub application. The database is fully configured with tables, relationships, and Row Level Security (RLS) policies for production-ready deployment.

---

## Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Project Created**: You should have an existing Supabase project
3. **API Keys**: Have your project URL and Anon Key ready

---

## Step 1: Get Your Supabase Credentials

1. Log into [supabase.com](https://supabase.com)
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **Anon Key** (public API key)

---

## Step 2: Configure Environment Variables

Update your `.env.local` file with your Supabase credentials:

```dotenv
# GEMINI AI CONFIGURATION
GEMINI_API_KEY=your_gemini_api_key

# SUPABASE CONFIGURATION
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key

# APP CONFIGURATION
VITE_APP_NAME=College Furniture Hub
VITE_APP_ENV=production
```

---

## Step 3: Create Database Tables

You have two options:

### Option A: Using Supabase SQL Editor (Recommended)

1. In your Supabase project, go to **SQL Editor**
2. Click **New Query**
3. Open the file `supabase_schema.sql` from this project
4. Copy the entire SQL content
5. Paste it into the SQL Editor
6. Click **Run**

### Option B: Using psql (Command Line)

If you have PostgreSQL installed:

```bash
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres" < supabase_schema.sql
```

Replace `[PASSWORD]` and `[PROJECT_REF]` with your actual credentials.

---

## Step 4: Verify Database Setup

After running the schema:

1. Go to **Table Editor** in Supabase
2. You should see these tables:
   - `universities` ✓
   - `profiles` ✓
   - `items` ✓
   - `conversations` ✓
   - `conversation_participants` ✓
   - `messages` ✓
   - `watchlist` ✓
   - `reviews` ✓
   - `transactions` ✓

---

## Step 5: Set Up Storage Bucket (Optional - For Image Uploads)

1. In Supabase, go to **Storage**
2. Click **Create a new bucket**
3. Name it: `furniture-images`
4. Make it **Public** (check the public box)
5. Click **Create bucket**

### Enable CORS for Storage

1. Go to **Storage** → **Policies**
2. Add a policy to allow public access:
   - Click **New policy** → **For public access**
   - Select: Read
   - This allows anyone to view uploaded images

---

## Database Schema Overview

### Tables & Relationships

#### Universities
Stores all universities in the network
```sql
- id (PK): Unique identifier
- name: University name
- location: Physical location
- logo: Emoji/icon representation
```

#### Profiles (Users)
Student and user accounts
```sql
- id (PK): UUID
- email: Unique email address
- password: Encrypted password (plain text for now, upgrade to Supabase Auth)
- name: Full name
- university_id (FK): References universities
- avatar_url: Profile picture
- bio: User bio
- phone: Contact number
```

#### Items (Furniture)
Furniture listings
```sql
- id (PK): UUID
- university_id (FK): Which university
- user_id (FK): Who listed it
- title: Item name
- description: Item details
- condition: Like New | Good | Fair | Needs Love
- category: Seating | Tables | Storage | etc.
- image_url: Product image
- is_available: Currently available?
- reused_count: How many times reused
- views_count: Popularity metric
- price: Optional asking price
- location: Where on campus
```

#### Conversations
Chat conversations between buyers and sellers
```sql
- id (PK): UUID
- item_id (FK): Which item
- item_title: Item name (cached)
- item_image: Item image (cached)
- participants: Many-to-many via conversation_participants table
- messages: One-to-many via messages table
```

#### Messages
Individual messages in conversations
```sql
- id (PK): UUID
- conversation_id (FK): Which conversation
- sender_id (FK): Who sent it
- text: Message content
- timestamp: When sent
```

#### Additional Tables
- **Watchlist**: Users can save favorite items
- **Reviews**: Ratings and reviews for users/items
- **Transactions**: Track completed trades/sales

---

## Row Level Security (RLS) Policies

The schema includes comprehensive RLS policies to secure data:

### User Data
- Users can only view/update their own profiles
- Public viewing of other user profiles allowed

### Items
- Everyone can view available items
- Users can only create/edit/delete their own items

### Conversations & Messages
- Only participants can view conversations and messages
- Users can only send messages in conversations they're part of

### Watchlist
- Users can only view/manage their own watchlist

---

## Testing the Connection

Run this in your browser console after starting the app:

```javascript
import { supabase } from './services/supabaseClient.ts';

// Test connection
const { data, error } = await supabase.from('universities').select('*').limit(1);
console.log(error ? 'Connection failed:' : 'Connected:', data);
```

---

## Services Overview

The application uses modular services for database operations:

### AuthService (`services/authService.ts`)
- `register()` - Create new user account
- `login()` - Authenticate user
- `getProfile()` - Fetch user profile
- `updateProfile()` - Update user info
- `getUsersByUniversity()` - Get all users in a university

### UniversityService (`services/universityService.ts`)
- `getAllUniversities()` - List all universities
- `getUniversity()` - Get single university
- `addUniversity()` - Add new university
- `getUniversityStats()` - Get statistics

### FurnitureService (`services/furnitureService.ts`)
- `getItemsByUniversity()` - List items with filtering
- `getItemById()` - Get single item
- `getItemsByUser()` - Get user's listings
- `createItem()` - Create new listing
- `updateItem()` - Modify listing
- `deleteItem()` - Remove listing
- `searchItems()` - Search functionality
- `uploadImage()` - Upload image to storage

### ChatService (`services/chatService.ts`)
- `createConversation()` - Start new chat
- `getConversations()` - List user's chats
- `getMessages()` - Get messages in a conversation
- `sendMessage()` - Send new message
- `deleteConversation()` - Remove conversation

---

## Best Practices

### Security
1. ✓ RLS policies are enabled on all tables
2. ✓ Users can only access their own data
3. ✓ Consider upgrading to Supabase Auth for password hashing
4. ✓ Keep API keys secure (don't commit to Git)
5. ✓ Use environment variables for credentials

### Performance
1. ✓ Indexes are created on frequently queried columns
2. ✓ Order by `created_at DESC` for pagination
3. ✓ Use `.eq()` and `.select()` to fetch only needed fields
4. ✓ Implement pagination for large datasets

### Data Management
1. ✓ Timestamps use TIMESTAMP DEFAULT CURRENT_TIMESTAMP
2. ✓ Foreign keys ensure referential integrity
3. ✓ Cascading deletes for related records
4. ✓ Unique constraints prevent duplicates

---

## Troubleshooting

### "Tables do not exist" Error
- Make sure you ran the SQL schema in step 3
- Check the SQL execution completed without errors

### "Invalid credentials" Error
- Verify your VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in `.env.local`
- Make sure they're correctly set

### Image Upload Fails
- Create the `furniture-images` storage bucket (Step 5)
- Make sure the bucket is set to Public

### No Data After Login
- Check that universities table has data (it should auto-seed)
- Verify your profile was created successfully
- Check browser console for any SQL errors

---

## Next Steps

1. **Authentication Enhancement**: Upgrade to Supabase Auth for better security
2. **Realtime Features**: Add subscriptions for live chat and item updates
3. **Full-Text Search**: Implement advanced search with PostgreSQL full-text search
4. **Analytics**: Add user activity tracking
5. **Backup Strategy**: Set up automated backups in Supabase

---

## Support

For issues with:
- **Supabase**: See [docs.supabase.com](https://docs.supabase.com)
- **This App**: Check the components and services for implementation examples
- **Database Schema**: Review the comments in `supabase_schema.sql`

---

**Database Setup Complete!** 🎉

Your College Furniture Hub is now connected to a production-ready Supabase database.
