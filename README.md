# College Furniture Hub 🪑

A production-ready web application for college students to buy, sell, and share furniture within their university community.

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![Node](https://img.shields.io/badge/node-16+-blue)
![TypeScript](https://img.shields.io/badge/typescript-5.8+-blue)
![React](https://img.shields.io/badge/react-19+-blue)
![Supabase](https://img.shields.io/badge/supabase-latest-green)

---

## 🚀 Features

### User Management
- **Registration & Authentication** - Secure sign-up and login with email/password
- **University-based Multi-tenancy** - Isolated communities per university
- **User Profiles** - Customizable profile with avatar, bio, and contact info

### Furniture Marketplace
- **Create Listings** - Post furniture items with images, condition, and pricing
- **Smart Search** - Find items by keyword across all categories
- **Advanced Filtering** - Filter by condition (Like New, Good, Fair, Needs Love) and category
- **Image Uploads** - Store images in Supabase Storage with public CDN

### Communication
- **Real-time Chat** - Message other students about items
- **Conversation History** - View all past conversations in one place
- **Participant Management** - Know who you're chatting with

### Additional Features
- **Reuse Tracking** - Track how many times items have been reused
- **Popularity Metrics** - View count shows trending items
- **Item Availability** - Mark items as sold or unavailable
- **Watchlist** - Save favorite items (database ready)
- **Reviews** - Rate and review sellers (database ready)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + TypeScript |
| **Build** | Vite 6 |
| **Database** | PostgreSQL (via Supabase) |
| **Auth** | Email/Password (upgradeable to Supabase Auth) |
| **Storage** | Supabase Storage (S3-compatible) |
| **AI** | Google Gemini API |
| **Styling** | Tailwind CSS |

---

## 📋 Prerequisites

- **Node.js** 16+
- **npm** or **yarn**
- **Supabase Account** (free at [supabase.com](https://supabase.com))
- **Google Gemini API Key** (optional, for AI features)

---

## ⚡ Quick Start

### 1. Clone & Install
```bash
git clone <repo-url>
cd collegefurniturehub
npm install
```

### 2. Configure Environment
Create `.env.local`:
```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
GEMINI_API_KEY=your_gemini_key
VITE_APP_ENV=development
```

### 3. Set Up Database
1. In Supabase: **SQL Editor** → **New Query**
2. Copy content from `supabase_schema.sql`
3. Paste and run
4. Done! ✓

### 4. Run Locally
```bash
npm run dev
```
Open http://localhost:5173

### 5. Build for Production
```bash
npm run build
npm run preview
```

---

## 📚 Documentation

- **[DATABASE_SETUP.md](./DATABASE_SETUP.md)** - Complete database setup and schema documentation
- **[PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md)** - Production deployment, security, and optimization
- **[API_DOCUMENTATION.md](./API_DOCUMENTATION.md)** - Complete service API reference with examples
- **[QUICK_START.md](./QUICK_START.md)** - 5-minute quick start guide
- **[IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)** - What was implemented and next steps

---

## 🗂️ Project Structure

```
collegefurniturehub/
├── src/
│   ├── services/
│   │   ├── authService.ts          # Authentication & user management
│   │   ├── universityService.ts    # University data management
│   │   ├── furnitureService.ts     # Items & listings
│   │   ├── chatService.ts          # Messaging system
│   │   ├── supabaseClient.ts       # Supabase initialization
│   │   └── db.ts                   # Legacy compatibility layer
│   ├── components/
│   │   ├── Auth.tsx                # Login/Register UI
│   │   ├── CreateListing.tsx       # Create item form
│   │   ├── FurnitureDetail.tsx     # Item detail view
│   │   ├── ChatSystem.tsx          # Chat interface
│   │   └── UniversitySelector.tsx  # University selection
│   ├── types.ts                    # TypeScript interfaces
│   ├── constants.ts                # App constants
│   ├── App.tsx                     # Main app component
│   └── index.tsx                   # React entry point
├── supabase_schema.sql             # Complete database schema
├── DATABASE_SETUP.md               # Database setup guide
├── PRODUCTION_GUIDE.md             # Production guidelines
├── API_DOCUMENTATION.md            # API reference
├── QUICK_START.md                  # Quick start guide
├── .env.local                      # Environment variables
├── vite.config.ts                  # Vite configuration
├── tsconfig.json                   # TypeScript configuration
├── package.json                    # Dependencies
└── index.html                      # HTML entry point
```

---

## 🔐 Database Schema

### Core Tables
- **universities** - University information
- **profiles** - User accounts and profiles
- **items** - Furniture listings
- **conversations** - Chat conversations
- **messages** - Chat messages
- **conversation_participants** - Chat participants

### Extended Tables
- **watchlist** - Saved favorite items
- **reviews** - User ratings and reviews
- **transactions** - Trade/sale history tracking

**Security:** All tables have Row Level Security (RLS) policies enabled.

---

## 🎯 Service APIs

### AuthService
```typescript
AuthService.register(email, password, name, universityId)
AuthService.login(email, password)
AuthService.getProfile(userId)
AuthService.updateProfile(userId, updates)
AuthService.getUsersByUniversity(universityId)
```

### UniversityService
```typescript
UniversityService.getAllUniversities()
UniversityService.getUniversity(universityId)
UniversityService.getUniversityStats(universityId)
```

### FurnitureService
```typescript
FurnitureService.getItemsByUniversity(universityId, options)
FurnitureService.getItemById(itemId)
FurnitureService.createItem(...)
FurnitureService.searchItems(universityId, keyword)
FurnitureService.uploadImage(file, universityId)
```

### ChatService
```typescript
ChatService.createConversation(itemId, itemTitle, itemImage, buyerId, sellerId)
ChatService.getConversations(userId)
ChatService.sendMessage(conversationId, senderId, text)
ChatService.getMessages(conversationId)
```

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for complete reference.

---

## 🚀 Deployment

### Option 1: Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Option 2: Docker
```bash
docker build -t college-furniture-hub .
docker run -p 80:3000 college-furniture-hub
```

### Option 3: Traditional Hosting
```bash
npm run build
# Deploy dist/ folder to your hosting
```

See [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md) for detailed instructions.

---

## 🔐 Security Features

✓ **Row Level Security (RLS)** - Data isolation by user and university  
✓ **Foreign Key Constraints** - Referential integrity  
✓ **Email Validation** - Valid email format required  
✓ **Password Validation** - Minimum 6 characters  
✓ **Secure Connections** - HTTPS/SSL  
✓ **Environment Variables** - Never commit secrets  

---

## 📈 Performance

- **Database Indexes** - 12+ indexes on frequently queried columns
- **Lazy Loading** - Components load only when needed
- **Image Optimization** - Automatic CDN serving from Supabase
- **Query Optimization** - Efficient filtering and pagination
- **Bundle Size** - 646 KB minified, 160 KB gzipped

---

## 🧪 Testing

### Run Tests (if configured)
```bash
npm run test
```

### Manual Testing Checklist
- [ ] User registration with various emails
- [ ] Login with correct and incorrect credentials
- [ ] Create listing with image upload
- [ ] Search and filter items
- [ ] Start conversation and send messages
- [ ] Update profile
- [ ] Delete listing
- [ ] Test on mobile device

---

## 📊 Performance Monitoring

For production:
- Enable Supabase Analytics
- Set up error tracking (Sentry, etc.)
- Monitor database query times
- Track user engagement

---

## 🐛 Troubleshooting

### Database Connection Issues
```
Error: "Tables do not exist"
→ Solution: Run supabase_schema.sql in Supabase SQL Editor
```

### Image Upload Fails
```
Error: "Upload failed"
→ Solution: Create 'furniture-images' storage bucket in Supabase
```

### Environment Variables Not Loading
```
Error: "Cannot read properties of undefined"
→ Solution: Make sure .env.local has VITE_ prefix for all variables
```

For more help, see [DATABASE_SETUP.md](./DATABASE_SETUP.md).

---

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

---

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 🙏 Acknowledgments

- Built with [React](https://react.dev)
- Database by [Supabase](https://supabase.com)
- Styling with [Tailwind CSS](https://tailwindcss.com)
- AI powered by [Google Gemini](https://ai.google.dev)

---

## 📞 Support

- 📖 Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- 🗂️ Review [DATABASE_SETUP.md](./DATABASE_SETUP.md)
- 🚀 Follow [PRODUCTION_GUIDE.md](./PRODUCTION_GUIDE.md)
- ❓ See [QUICK_START.md](./QUICK_START.md)

---

## 🚀 Live Demo

[Demo Link - To be deployed]

---

**Ready to transform college furniture shopping?** Start with `npm run dev` and build something amazing! 🎉

*Last Updated: November 22, 2025*  
*Status: Production-Ready ✅*
