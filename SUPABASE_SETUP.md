# Supabase Setup Guide

This guide will help you set up Supabase for your Family Expense Tracker application.

## 🚀 Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - **Name**: `family-expense-tracker`
   - **Database Password**: Create a strong password
   - **Region**: Choose the closest region to your users
6. Click "Create new project"

## 🔧 Step 2: Get Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **Anon public key** (starts with `eyJ...`)
   - **Service role key** (starts with `eyJ...`)

## 📝 Step 3: Update Environment Variables

1. Create a `.env.local` file in your project root
2. Add your Supabase credentials:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Clerk Authentication (already configured)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_bm9ybWFsLWRvcnktMzYuY2xlcmsuYWNjb3VudHMuZGV2JA
CLERK_SECRET_KEY=sk_test_ekqSNAnXkLdJmw9Dj7J3PW8RkS3NOiT5j8KHZC7pgN

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="Family Expense Tracker"
NODE_ENV=development
```

## 🗄️ Step 4: Run Database Migration

1. In your Supabase dashboard, go to **SQL Editor**
2. Click "New query"
3. Copy and paste the entire content from `supabase/migrations/001_initial_schema.sql`
4. Click "Run" to execute the migration

This will create:
- ✅ All database tables (families, family_members, expenses, categories)
- ✅ Proper relationships and constraints
- ✅ Row Level Security (RLS) policies
- ✅ Database indexes for performance
- ✅ Default categories for new families
- ✅ Automatic timestamp updates

## 🔐 Step 5: Configure Authentication

Since we're using Clerk for authentication, we need to configure Supabase to work with Clerk:

1. In Supabase dashboard, go to **Authentication** → **Settings**
2. Under **Site URL**, add: `http://localhost:3000`
3. Under **Redirect URLs**, add:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/dashboard`

## 🧪 Step 6: Test the Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Visit `http://localhost:3000`
4. Try signing up/signing in
5. Navigate to the dashboard

## 📊 Step 7: Verify Database Tables

In your Supabase dashboard, go to **Table Editor** to verify:

- ✅ `families` table exists
- ✅ `family_members` table exists
- ✅ `expenses` table exists
- ✅ `categories` table exists
- ✅ RLS policies are enabled
- ✅ Default categories are created

## 🔍 Step 8: Test Database Operations

You can test the database operations using the Supabase SQL Editor:

```sql
-- Test family creation
INSERT INTO families (name, description, currency) 
VALUES ('Test Family', 'A test family', 'USD');

-- Test category retrieval
SELECT * FROM categories WHERE family_id = 'your-family-id';

-- Test expense creation
INSERT INTO expenses (family_id, amount, category, description, date, paid_by, created_by)
VALUES ('your-family-id', 50.00, 'Food & Dining', 'Test expense', '2024-01-01', 'user-id', 'user-id');
```

## 🚨 Troubleshooting

### Common Issues:

1. **RLS Policy Errors**
   - Make sure you're authenticated
   - Check that user_id matches auth.uid()

2. **Connection Errors**
   - Verify your environment variables
   - Check that Supabase URL is correct
   - Ensure your IP is not blocked

3. **Permission Errors**
   - Verify RLS policies are properly configured
   - Check that user is a member of the family

### Debug Commands:

```bash
# Check environment variables
echo $NEXT_PUBLIC_SUPABASE_URL

# Test Supabase connection
curl -X GET "https://your-project.supabase.co/rest/v1/" \
  -H "apikey: your_anon_key"
```

## 📈 Next Steps

After successful setup:

1. **Create Family Management Features**
   - Family creation form
   - Member invitation system
   - Family settings

2. **Build Expense Tracking**
   - Expense entry forms
   - Expense listing and filtering
   - Category management

3. **Add Real-time Features**
   - Live expense updates
   - Real-time notifications
   - Collaborative editing

4. **Implement Analytics**
   - Spending reports
   - Charts and visualizations
   - Export functionality

## 🔒 Security Notes

- ✅ Row Level Security (RLS) is enabled
- ✅ All tables have proper access policies
- ✅ User authentication is required
- ✅ Data is isolated by family
- ✅ Admin-only operations are protected

## 📚 Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Database Schema Design](https://supabase.com/docs/guides/database/designing-schemas)

---

Your Supabase setup is now complete! You can start building the family expense tracking features using the database utilities in `src/lib/database.ts`.
