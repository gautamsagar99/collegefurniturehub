# College Furniture Hub - Complete Setup Checklist

## ✅ Pre-Setup Requirements

- [ ] Node.js 16+ installed
- [ ] npm or yarn installed
- [ ] Supabase account created (https://supabase.com)
- [ ] Supabase project created
- [ ] Google Gemini API key obtained (optional)
- [ ] Git repository configured

---

## 📦 Installation Phase

### 1. Clone Repository
```bash
git clone <repository-url>
cd collegefurniturehub
```
- [ ] Repository cloned successfully
- [ ] .git directory exists
- [ ] Remote URL configured

### 2. Install Dependencies
```bash
npm install
```
- [ ] node_modules folder created
- [ ] package-lock.json updated
- [ ] No dependency conflicts
- [ ] Supabase package installed
- [ ] React and TypeScript available

### 3. Verify Installation
```bash
npm list @supabase/supabase-js react typescript
node --version
```
- [ ] All packages listed
- [ ] Versions compatible
- [ ] Node version >= 16

---

## 🔧 Configuration Phase

### 4. Get Supabase Credentials

In Supabase Dashboard:
1. [ ] Log in to dashboard.supabase.com
2. [ ] Select your project
3. [ ] Go to **Settings** → **API**
4. [ ] Copy **Project URL**
   - Format: `https://[project-ref].supabase.co`
   - [ ] URL copied to clipboard
5. [ ] Copy **Anon Key** (public)
   - [ ] Key copied and secured

### 5. Create .env.local File

```bash
# Create file
touch .env.local

# Or on Windows:
# type nul > .env.local
```
- [ ] .env.local file created in project root
- [ ] File is git-ignored (in .gitignore)

### 6. Configure Environment Variables

Add to `.env.local`:
```dotenv
VITE_SUPABASE_URL=https://[your-project].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...
GEMINI_API_KEY=your_key_here
VITE_APP_NAME=College Furniture Hub
VITE_APP_ENV=development
```

- [ ] VITE_SUPABASE_URL configured
- [ ] VITE_SUPABASE_ANON_KEY configured
- [ ] GEMINI_API_KEY configured
- [ ] All values without quotes
- [ ] No secrets in version control

### 7. Verify Configuration

```bash
# Check TypeScript recognizes env vars
npm run build 2>&1 | head -20
```
- [ ] No "cannot find" errors for env vars
- [ ] Build starts successfully

---

## 🗄️ Database Setup Phase

### 8. Prepare SQL Schema

- [ ] Locate `supabase_schema.sql` in project root
- [ ] Open file and review content
- [ ] Verify all CREATE TABLE statements present
- [ ] Verify RLS policies included

### 9. Execute SQL Schema

**Via Supabase Dashboard (Recommended):**

1. [ ] Log in to Supabase dashboard
2. [ ] Select your project
3. [ ] Go to **SQL Editor**
4. [ ] Click **New Query**
5. [ ] Click **New blank query** (or paste from file)
6. [ ] Copy entire `supabase_schema.sql` content
7. [ ] Paste into SQL editor
8. [ ] Click **Run** button
9. [ ] Wait for completion (usually 30-60 seconds)
10. [ ] See "successfully" message
11. [ ] No error messages shown

**OR Via Command Line:**

```bash
psql "postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres" < supabase_schema.sql
```
- [ ] Command executed successfully
- [ ] No psql errors

### 10. Verify Database Tables

In Supabase Dashboard → **Table Editor**:

- [ ] `universities` table exists
  - [ ] Has 6 rows (auto-seeded)
- [ ] `profiles` table exists
  - [ ] Has columns: id, email, password, name, university_id, avatar_url
- [ ] `items` table exists
  - [ ] Has columns: id, university_id, user_id, title, description, condition, category, image_url
- [ ] `conversations` table exists
- [ ] `conversation_participants` table exists
- [ ] `messages` table exists
- [ ] `watchlist` table exists
- [ ] `reviews` table exists
- [ ] `transactions` table exists

### 11. Create Storage Bucket

In Supabase Dashboard → **Storage**:

1. [ ] Click **Create a new bucket**
2. [ ] Name: `furniture-images`
3. [ ] [ ] Set to **Public** (check the box)
4. [ ] Click **Create bucket**
5. [ ] Bucket appears in list

### 12. Configure Storage Policies

In Supabase Dashboard → **Storage** → **Policies**:

1. [ ] Select `furniture-images` bucket
2. [ ] [ ] Add policy for SELECT (read)
   - [ ] For public access
3. [ ] Add policy for INSERT (upload)
   - [ ] For authenticated users

---

## 🧪 Testing Phase

### 13. Test Local Development

```bash
npm run dev
```
- [ ] Dev server started successfully
- [ ] No error messages in console
- [ ] Application loads at http://localhost:5173
- [ ] No TypeScript errors
- [ ] No JavaScript console errors

### 14. Test Database Connection

In browser developer tools:
```javascript
// Check connection to Supabase
```
- [ ] No CORS errors
- [ ] Connection successful
- [ ] Tables accessible

### 15. Test User Registration

1. [ ] Click "Select a University"
2. [ ] Choose "Stanford University"
3. [ ] Click "Sign up"
4. [ ] Fill registration form:
   - [ ] Name: "Test User"
   - [ ] Email: "test@stanford.edu"
   - [ ] Password: "test12345"
5. [ ] Click "Register Student Account"
6. [ ] Registration completes without error
7. [ ] Redirected to browse page
8. [ ] User logged in successfully

**Check Supabase:**
```sql
SELECT * FROM profiles WHERE email = 'test@stanford.edu';
```
- [ ] User record created in database
- [ ] Email, name, university_id populated correctly

### 16. Test University Loading

- [ ] All 6 universities displayed:
  - [ ] Stanford University
  - [ ] MIT
  - [ ] NYU
  - [ ] UCLA
  - [ ] UT Austin
  - [ ] University of Michigan
- [ ] Logos/emojis display correctly

### 17. Test Item Listing

- [ ] Browse page shows furniture items
- [ ] Items from selected university only
- [ ] Each item displays:
  - [ ] Image
  - [ ] Title
  - [ ] Condition
  - [ ] Category
  - [ ] Owner name

### 18. Test Image Upload

1. [ ] Click "Create Listing"
2. [ ] Fill in item details
3. [ ] Select an image file
4. [ ] Click upload/submit
5. [ ] Image uploads successfully
6. [ ] Image URL stored in database
7. [ ] Image accessible in browser

### 19. Test Search

- [ ] Enter search keyword
- [ ] Results filter correctly
- [ ] Multiple results show
- [ ] Empty results show when no matches

### 20. Test Chat

1. [ ] Click on an item
2. [ ] Click "Message Seller"
3. [ ] Start new conversation
4. [ ] Send test message
5. [ ] Message appears in chat
6. [ ] Message stored in database

---

## 🏗️ Build Phase

### 21. Build for Production

```bash
npm run build
```
- [ ] Build completes successfully
- [ ] No build errors
- [ ] No TypeScript errors
- [ ] dist/ folder created
- [ ] dist/index.html exists

### 22. Check Build Output

```bash
npm run preview
```
- [ ] Preview server starts
- [ ] Application loads correctly
- [ ] All features work in preview
- [ ] No 404 errors
- [ ] Performance acceptable

### 23. Verify Build Size

- [ ] Total JavaScript < 1MB (gzipped)
- [ ] Images optimized
- [ ] No unused dependencies included

---

## 📚 Documentation Review

### 24. Review Documentation

- [ ] Read `README.md` - Overview and features
- [ ] Read `QUICK_START.md` - Quick setup reference
- [ ] Read `DATABASE_SETUP.md` - Database details
- [ ] Read `API_DOCUMENTATION.md` - Service APIs
- [ ] Read `PRODUCTION_GUIDE.md` - Deployment
- [ ] Read `IMPLEMENTATION_SUMMARY.md` - What was built

---

## 🔒 Security Checklist

### 25. Security Configuration

- [ ] .env.local in .gitignore (no secrets in Git)
- [ ] API keys not hardcoded anywhere
- [ ] RLS policies enabled on all tables
- [ ] Storage bucket is public only for GET
- [ ] No admin keys exposed to frontend
- [ ] Password validation in place (min 6 chars)
- [ ] Email validation implemented

### 26. Environment Separation

- [ ] Development .env.local configured
- [ ] Create .env.production for production
- [ ] Different Supabase project for production (optional)
- [ ] Different API keys between environments

---

## 📝 Pre-Production Checklist

### 27. Code Quality

- [ ] No console.log statements in production code
- [ ] No TODO comments left behind
- [ ] No hardcoded values
- [ ] Error handling implemented
- [ ] Loading states show progress
- [ ] Empty states handled

### 28. Performance

- [ ] Images lazy-loaded
- [ ] Large lists paginated
- [ ] Database queries optimized
- [ ] No N+1 query problems
- [ ] CSS minified
- [ ] JavaScript bundled

### 29. Browser Testing

- [ ] Works on Chrome (latest)
- [ ] Works on Firefox (latest)
- [ ] Works on Safari (latest)
- [ ] Works on Edge (latest)
- [ ] Responsive on mobile
- [ ] Responsive on tablet
- [ ] Responsive on desktop

### 30. User Experience

- [ ] No broken links
- [ ] All buttons clickable
- [ ] Forms submit successfully
- [ ] Success messages show
- [ ] Error messages helpful
- [ ] Navigation works
- [ ] Keyboard navigation works

---

## 🚀 Deployment Preparation

### 31. Prepare Deployment

- [ ] Choose hosting platform (Vercel, Netlify, etc.)
- [ ] Create account if needed
- [ ] Connect Git repository
- [ ] Configure build command: `npm run build`
- [ ] Configure output directory: `dist`
- [ ] Add environment variables to platform

### 32. Pre-Deployment Test

```bash
# Clean build
rm -rf node_modules dist
npm install
npm run build
npm run preview
```
- [ ] Clean build succeeds
- [ ] Preview works
- [ ] No cached issues

---

## ✨ Post-Deployment Checklist

### 33. After Deployment

- [ ] Live site accessible
- [ ] HTTPS configured
- [ ] Domain configured
- [ ] All features working
- [ ] Images loading from CDN
- [ ] Database connected
- [ ] Chat functional
- [ ] Search working
- [ ] Mobile responsive

### 34. Monitoring Setup

- [ ] Error tracking configured (Sentry, etc.)
- [ ] Analytics configured (Google Analytics, etc.)
- [ ] Uptime monitoring configured
- [ ] Database backups verified
- [ ] Daily backup check

---

## 📞 Getting Help

### When You Get Stuck

1. **Database Issues**
   - Check `DATABASE_SETUP.md`
   - Verify schema ran completely
   - Check Supabase dashboard for errors

2. **Connection Issues**
   - Verify .env.local has correct URLs
   - Check API keys haven't expired
   - Check CORS settings

3. **Image Upload Issues**
   - Verify storage bucket created
   - Check bucket is public
   - Check file size < 10MB

4. **Feature Issues**
   - Check `API_DOCUMENTATION.md`
   - Review service implementation
   - Check browser console for errors

### Resources

- Supabase Docs: https://supabase.com/docs
- React Docs: https://react.dev
- TypeScript: https://www.typescriptlang.org
- Vite: https://vitejs.dev

---

## ✅ Final Verification

### 35. Complete Setup Test

- [ ] User can register
- [ ] User can login
- [ ] User can view items
- [ ] User can create item with image
- [ ] User can search items
- [ ] User can message another user
- [ ] Chat history persists
- [ ] Can switch universities
- [ ] App works on mobile
- [ ] Build succeeds without errors

---

## 🎉 Congratulations!

You've successfully set up College Furniture Hub!

### You can now:
- ✅ Run locally: `npm run dev`
- ✅ Build for production: `npm run build`
- ✅ Deploy to any hosting
- ✅ Scale the application
- ✅ Add new features

### Next steps:
1. Deploy to your hosting platform
2. Set up monitoring
3. Configure analytics
4. Plan feature releases
5. Gather user feedback

---

**Happy building! 🚀**

*Last updated: November 22, 2025*
