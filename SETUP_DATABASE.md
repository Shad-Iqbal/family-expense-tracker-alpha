# Database Setup Guide

## 🗄️ Setting Up Your Supabase Database

The "Failed to create family" error occurs because the database tables haven't been created yet. Follow these steps to fix it:

### **Step 1: Access Your Supabase Dashboard**

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Sign in to your account
3. Select your project: `aoddjmqctklpngvqtwjj`

### **Step 2: Run the Database Migration**

1. In your Supabase dashboard, click on **"SQL Editor"** in the left sidebar
2. Click **"New query"**
3. Copy and paste the entire content from `supabase/migrations/001_initial_schema.sql`
4. Click **"Run"** to execute the migration

**✅ The migration has been simplified and should run without errors!**

### **Step 3: Verify the Tables**

After running the migration, you should see these tables created:
- ✅ `families`
- ✅ `family_members` 
- ✅ `expenses`
- ✅ `categories`

### **Step 4: Test the Application**

1. Restart your development server:
   ```bash
   npm run dev
   ```

2. Try creating a family again - it should work now!

## 🔧 What Changed

The migration has been simplified to work better with Clerk authentication:

- **Removed RLS policies** that were causing UUID/text type conflicts
- **Changed user_id fields** from UUID to TEXT to work with Clerk's string IDs
- **Security is now handled** at the application level through API routes
- **Added proper access controls** in the database functions

## 📋 What the Migration Creates

The migration script creates:

1. **Tables:**
   - `families` - Stores family information
   - `family_members` - Stores family member relationships
   - `expenses` - Stores expense records
   - `categories` - Stores expense categories

2. **Features:**
   - Automatic timestamps
   - Default categories for new families
   - Proper indexing for performance
   - Application-level security checks

3. **Security:**
   - All security is handled in the API routes
   - User authentication through Clerk
   - Family membership validation
   - Role-based access control

## 🎯 After Setup

Once the database is set up, you can:
- ✅ Create families with BDT currency and Dhaka timezone
- ✅ Add family members with proper roles
- ✅ Track expenses in your preferred currency
- ✅ View analytics and reports

## 🆘 If You Still Have Issues

1. **Check the browser console** for specific error messages
2. **Verify your environment variables** are correct
3. **Make sure you're signed in** with Clerk
4. **Check the Supabase logs** in the dashboard

## 🔍 Testing the Setup

After running the migration, test these features:

1. **Create a family** with BDT currency
2. **Add family members** 
3. **Create expenses**
4. **View family dashboard**

---

**Need help?** Check the Supabase documentation or ask for assistance!
