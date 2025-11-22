# Quick Start Guide - College Furniture Hub

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js 16+
- npm or yarn
- Supabase account (free at supabase.com)

---

## Step 1: Clone & Install

```bash
cd collegefurniturehub
npm install
```

---

## Step 2: Configure Environment

Create `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
GEMINI_API_KEY=your_gemini_key_here
VITE_APP_ENV=development
```

Get credentials from:
- **Supabase**: dashboard.supabase.com → Settings → API
- **Gemini**: AI Studio (makersuite.google.com/app/apikey)

---

## Step 3: Set Up Database

1. Copy `supabase_schema.sql`
2. In Supabase: SQL Editor → New Query
3. Paste the SQL and click Run
4. Done! ✓

---

## Step 4: Run Locally

```bash
npm run dev
```

Open http://localhost:5173

---

## Step 5: Test the App

1. Select a university
2. Register with test email
3. Browse furniture listings
4. Create a test item
5. Start a chat

---

## 📚 Documentation

- **DATABASE_SETUP.md** - Detailed database configuration
- **PRODUCTION_GUIDE.md** - Production deployment checklist
- **API_DOCUMENTATION.md** - Complete service API reference

---

## 🗂️ Project Structure

```
src/
├── services/
│   ├── authService.ts       # User authentication
│   ├── universityService.ts # University data
│   ├── furnitureService.ts  # Items & listings
│   ├── chatService.ts       # Messaging
│   ├── supabaseClient.ts    # DB connection
│   └── db.ts                # Legacy compatibility
├── components/
│   ├── Auth.tsx             # Login/Register
│   ├── CreateListing.tsx    # New item form
│   ├── FurnitureDetail.tsx  # Item details
│   └── ChatSystem.tsx       # Messaging UI
├── types.ts                 # TypeScript types
├── constants.ts             # App constants
└── App.tsx                  # Main component
```

---

## 🔐 Key Features

✓ User Registration & Authentication  
✓ University Selection & Multi-tenancy  
✓ Item Listings with Images  
✓ Real-time Chat System  
✓ Search & Filtering  
✓ User Profiles  
✓ Item Tracking (reused count, views)  

---

## 🛠️ Available Commands

```bash
npm run dev       # Start dev server
npm run build     # Build for production
npm run preview   # Preview production build
npm run type-check # TypeScript type checking (if configured)
```

---

## 🚨 Troubleshooting

### "Connection failed" Error
→ Check `.env.local` has correct Supabase credentials

### "Tables do not exist"
→ Run the SQL schema from Step 3

### "Image upload fails"
→ Create `furniture-images` storage bucket in Supabase

### No universities showing
→ Refresh page, universities auto-seed on first load

---

## 💡 Next Steps

1. **Customize branding** - Update colors in CSS
2. **Add email verification** - Enable in Supabase Auth
3. **Set up analytics** - Connect to Google Analytics
4. **Deploy to production** - See PRODUCTION_GUIDE.md

---

## 📞 Support

- **Docs**: docs.supabase.com
- **Community**: community.supabase.com
- **Issues**: Create GitHub issue

---

**Ready to go!** Start the dev server and happy coding! 🎉
