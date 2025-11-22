# College Furniture Hub - Service API Documentation

## Overview

The application uses modular services to interact with the Supabase database. This document provides comprehensive API documentation for each service.

---

## Table of Contents

1. [AuthService](#authservice)
2. [UniversityService](#universityservice)
3. [FurnitureService](#furnitureservice)
4. [ChatService](#chatservice)
5. [Error Handling](#error-handling)
6. [Examples](#examples)

---

## AuthService

Handles user authentication, registration, and profile management.

### Import
```typescript
import { AuthService } from '../services/authService';
```

### Methods

#### `register(email, password, name, universityId)`
Create a new user account.

**Parameters:**
- `email` (string): User's email address
- `password` (string): Password (min 6 characters)
- `name` (string): User's full name
- `universityId` (string): University ID

**Returns:**
```typescript
Promise<{
  user: User | null;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await AuthService.register(
  'student@stanford.edu',
  'password123',
  'John Doe',
  'stanford'
);

if (result.error) {
  console.error('Registration failed:', result.error);
} else {
  console.log('Welcome,', result.user?.name);
}
```

---

#### `login(email, password)`
Authenticate an existing user.

**Parameters:**
- `email` (string): User's email
- `password` (string): User's password

**Returns:**
```typescript
Promise<{
  user: User | null;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await AuthService.login(
  'student@stanford.edu',
  'password123'
);

if (result.user) {
  localStorage.setItem('userId', result.user.id);
}
```

---

#### `getProfile(userId)`
Fetch user's profile information.

**Parameters:**
- `userId` (string): User's ID (UUID)

**Returns:**
```typescript
Promise<User | null>
```

**Example:**
```typescript
const user = await AuthService.getProfile(userId);
console.log(user?.email, user?.name, user?.avatar);
```

---

#### `updateProfile(userId, updates)`
Update user's profile information.

**Parameters:**
- `userId` (string): User's ID
- `updates` (object): Fields to update
  - `name?` (string): New name
  - `bio?` (string): User bio
  - `phone?` (string): Phone number
  - `avatar_url?` (string): Avatar URL

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await AuthService.updateProfile(userId, {
  bio: 'Senior at Stanford',
  phone: '+1-555-0123'
});
```

---

#### `getUsersByUniversity(universityId)`
Get all users from a specific university.

**Parameters:**
- `universityId` (string): University ID

**Returns:**
```typescript
Promise<User[]>
```

**Example:**
```typescript
const students = await AuthService.getUsersByUniversity('stanford');
console.log(`Found ${students.length} students`);
```

---

#### `deleteAccount(userId)`
Delete user account (destructive operation).

**Parameters:**
- `userId` (string): User's ID

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

## UniversityService

Manages university data and information.

### Import
```typescript
import { UniversityService } from '../services/universityService';
```

### Methods

#### `getAllUniversities()`
Get list of all universities.

**Returns:**
```typescript
Promise<University[]>
```

**Example:**
```typescript
const universities = await UniversityService.getAllUniversities();
universities.forEach(uni => {
  console.log(`${uni.logo} ${uni.name} - ${uni.location}`);
});
```

---

#### `getUniversity(universityId)`
Get single university by ID.

**Parameters:**
- `universityId` (string): University ID

**Returns:**
```typescript
Promise<University | null>
```

---

#### `addUniversity(id, name, location, logo)`
Add a new university (admin only).

**Parameters:**
- `id` (string): Unique ID (e.g., 'stanford')
- `name` (string): Full university name
- `location` (string): Location
- `logo` (string): Emoji or icon

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `getUniversityStats(universityId)`
Get statistics for a university.

**Parameters:**
- `universityId` (string): University ID

**Returns:**
```typescript
Promise<{
  totalUsers: number;
  totalItems: number;
  availableItems: number;
} | null>
```

**Example:**
```typescript
const stats = await UniversityService.getUniversityStats('stanford');
console.log(`${stats.availableItems} items available for ${stats.totalUsers} users`);
```

---

## FurnitureService

Manages furniture items and listings.

### Import
```typescript
import { FurnitureService } from '../services/furnitureService';
```

### Methods

#### `getItemsByUniversity(universityId, options?)`
Get furniture items for a university with filtering.

**Parameters:**
- `universityId` (string): University ID
- `options?` (object):
  - `category?` (Category): Filter by category
  - `condition?` (Condition): Filter by condition
  - `sortBy?` ('newest' | 'popular' | 'reused'): Sort order

**Returns:**
```typescript
Promise<FurnitureItem[]>
```

**Example:**
```typescript
const seating = await FurnitureService.getItemsByUniversity('stanford', {
  category: Category.SEATING,
  sortBy: 'newest'
});
```

---

#### `getItemById(itemId)`
Get single item with view count incremented.

**Parameters:**
- `itemId` (string): Item UUID

**Returns:**
```typescript
Promise<FurnitureItem | null>
```

---

#### `getItemsByUser(userId)`
Get all items posted by a user.

**Parameters:**
- `userId` (string): User UUID

**Returns:**
```typescript
Promise<FurnitureItem[]>
```

---

#### `createItem(universityId, userId, title, description, condition, category, imageUrl, ownerName, price?, location?)`
Create a new furniture listing.

**Parameters:**
- `universityId` (string): University ID
- `userId` (string): Seller's user ID
- `title` (string): Item name (max 100 chars)
- `description` (string): Item details
- `condition` (Condition): Item condition
- `category` (Category): Item category
- `imageUrl` (string): Image URL
- `ownerName` (string): Display name
- `price?` (number): Optional price
- `location?` (string): Location on campus

**Returns:**
```typescript
Promise<{
  success: boolean;
  itemId?: string;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await FurnitureService.createItem(
  'stanford',
  userId,
  'IKEA Chair',
  'Comfortable desk chair',
  Condition.GOOD,
  Category.SEATING,
  imageUrl,
  'John D.',
  50,
  'Dorm 5'
);

if (result.success) {
  console.log('Item created:', result.itemId);
}
```

---

#### `updateItem(itemId, updates)`
Update an existing item.

**Parameters:**
- `itemId` (string): Item UUID
- `updates` (object): Fields to update (partial FurnitureItem)

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `deleteItem(itemId)`
Delete an item listing.

**Parameters:**
- `itemId` (string): Item UUID

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `markItemUnavailable(itemId)`
Mark item as sold/no longer available.

**Parameters:**
- `itemId` (string): Item UUID

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `incrementReusedCount(itemId)`
Increment the reused count for an item.

**Parameters:**
- `itemId` (string): Item UUID

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `searchItems(universityId, keyword)`
Search items by keyword.

**Parameters:**
- `universityId` (string): University ID
- `keyword` (string): Search term

**Returns:**
```typescript
Promise<FurnitureItem[]>
```

**Example:**
```typescript
const results = await FurnitureService.searchItems('stanford', 'desk');
```

---

#### `uploadImage(file, universityId)`
Upload image to storage.

**Parameters:**
- `file` (File): Image file from input
- `universityId` (string): University ID (for organization)

**Returns:**
```typescript
Promise<{
  url: string | null;
  error: string | null;
}>
```

**Example:**
```typescript
const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
const file = fileInput.files?.[0];

if (file) {
  const result = await FurnitureService.uploadImage(file, universityId);
  if (result.url) {
    setImageUrl(result.url);
  }
}
```

---

## ChatService

Manages conversations and messaging.

### Import
```typescript
import { ChatService } from '../services/chatService';
```

### Methods

#### `createConversation(itemId, itemTitle, itemImage, buyerId, sellerId)`
Start a new conversation about an item.

**Parameters:**
- `itemId` (string): Item UUID
- `itemTitle` (string): Item name (cached)
- `itemImage` (string): Item image URL (cached)
- `buyerId` (string): Interested buyer's user ID
- `sellerId` (string): Item seller's user ID

**Returns:**
```typescript
Promise<{
  conversationId: string | null;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await ChatService.createConversation(
  itemId,
  'IKEA Chair',
  imageUrl,
  currentUserId,
  item.userId
);

if (result.conversationId) {
  navigateTo(`/chat/${result.conversationId}`);
}
```

---

#### `getConversations(userId)`
Get all conversations for a user.

**Parameters:**
- `userId` (string): User UUID

**Returns:**
```typescript
Promise<Conversation[]>
```

---

#### `getConversation(conversationId)`
Get single conversation with all messages.

**Parameters:**
- `conversationId` (string): Conversation UUID

**Returns:**
```typescript
Promise<Conversation | null>
```

---

#### `getMessages(conversationId)`
Get all messages in a conversation.

**Parameters:**
- `conversationId` (string): Conversation UUID

**Returns:**
```typescript
Promise<Message[]>
```

---

#### `sendMessage(conversationId, senderId, text)`
Send a message in a conversation.

**Parameters:**
- `conversationId` (string): Conversation UUID
- `senderId` (string): Sender's user ID
- `text` (string): Message content

**Returns:**
```typescript
Promise<{
  success: boolean;
  messageId?: string;
  error: string | null;
}>
```

**Example:**
```typescript
const result = await ChatService.sendMessage(
  conversationId,
  currentUserId,
  'Is this still available?'
);
```

---

#### `deleteConversation(conversationId)`
Delete an entire conversation.

**Parameters:**
- `conversationId` (string): Conversation UUID

**Returns:**
```typescript
Promise<{
  success: boolean;
  error: string | null;
}>
```

---

#### `getParticipants(conversationId)`
Get user IDs of conversation participants.

**Parameters:**
- `conversationId` (string): Conversation UUID

**Returns:**
```typescript
Promise<string[]>
```

---

## Error Handling

All services follow a consistent error pattern:

```typescript
// Pattern 1: { data | null, error: string | null }
const result = await SomeService.operation();
if (result.error) {
  console.error(result.error);
  // Handle error
} else {
  console.log(result.data);
}

// Pattern 2: Direct null
const data = await SomeService.getSomething();
if (!data) {
  console.error('Not found');
}
```

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Email already registered" | Duplicate email | Use different email |
| "Invalid email or password" | Wrong credentials | Check credentials |
| "Database tables are missing" | Schema not deployed | Run SQL schema |
| "Failed to upload image" | Storage bucket not configured | Create storage bucket |
| "Rate limit exceeded" | Too many requests | Wait before retrying |

---

## Examples

### Complete User Flow

```typescript
// 1. Register
const registerResult = await AuthService.register(
  'student@stanford.edu',
  'password123',
  'John Doe',
  'stanford'
);

if (registerResult.error) {
  console.error(registerResult.error);
  return;
}

const userId = registerResult.user?.id;

// 2. Get universities
const universities = await UniversityService.getAllUniversities();

// 3. Browse items
const items = await FurnitureService.getItemsByUniversity('stanford', {
  category: Category.SEATING,
  sortBy: 'newest'
});

// 4. View item details
const item = await FurnitureService.getItemById(items[0].id);

// 5. Start conversation
const chatResult = await ChatService.createConversation(
  item.id,
  item.title,
  item.imageUrl,
  userId,
  item.userId
);

// 6. Send message
if (chatResult.conversationId) {
  await ChatService.sendMessage(
    chatResult.conversationId,
    userId,
    'Is this available?'
  );
}
```

### Search and List Items

```typescript
// Search functionality
async function searchAndList(universityId: string, keyword: string) {
  try {
    const results = await FurnitureService.searchItems(universityId, keyword);
    
    console.log(`Found ${results.length} items matching "${keyword}"`);
    
    results.forEach(item => {
      console.log(`- ${item.title} (${item.condition})`);
      console.log(`  Posted by ${item.ownerName}`);
      console.log(`  ${item.reusedCount} times reused`);
    });
    
    return results;
  } catch (error) {
    console.error('Search failed:', error);
    return [];
  }
}
```

### Create Listing with Image

```typescript
async function createListing(file: File) {
  const universityId = 'stanford';
  const userId = getCurrentUserId();
  
  // Upload image
  const uploadResult = await FurnitureService.uploadImage(file, universityId);
  if (uploadResult.error) {
    console.error('Image upload failed:', uploadResult.error);
    return;
  }
  
  // Create listing
  const itemResult = await FurnitureService.createItem(
    universityId,
    userId,
    'Desk Chair',
    'Barely used desk chair, perfect condition',
    Condition.LIKE_NEW,
    Category.SEATING,
    uploadResult.url!,
    'John D.',
    75,
    'Dorm 5'
  );
  
  if (itemResult.success) {
    console.log('Listing created:', itemResult.itemId);
  }
}
```

---

**For more examples, check the component implementations in `/components`**
