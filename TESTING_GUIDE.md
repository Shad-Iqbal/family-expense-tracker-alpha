# Family Expense Tracker - Testing Guide

## 🚀 Quick Start Testing

### **Step 1: Environment Setup**

1. **Install Dependencies**
```bash
npm install
```

2. **Create Environment File**
Create `.env.local` in your project root:
```env
# Supabase Configuration (you'll get these from Supabase dashboard)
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

3. **Set Up Supabase Database**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Copy your project URL and API keys
   - Run the migration from `supabase/migrations/001_initial_schema.sql`

4. **Start Development Server**
```bash
npm run dev
```

---

## 🧪 Testing Scenarios

### **Scenario 1: User Registration & Authentication**

1. **Visit the App**
   - Go to `http://localhost:3000`
   - You should see the landing page with "Get Started" and "Sign In" buttons

2. **Create Account**
   - Click "Get Started"
   - Fill out the registration form
   - Verify email (check your email or use Clerk's test mode)
   - You should be redirected to the dashboard

3. **Sign In**
   - Sign out and try signing back in
   - Verify you're redirected to the dashboard

**Expected Results:**
- ✅ Landing page loads correctly
- ✅ Registration form works
- ✅ Email verification works
- ✅ Sign in works
- ✅ Dashboard loads after authentication

---

### **Scenario 2: Family Creation**

1. **Create New Family**
   - From dashboard, click "Create Family"
   - Fill out the form:
     - **Family Name**: "Test Family"
     - **Description**: "A test family for expense tracking"
     - **Currency**: USD
     - **Timezone**: UTC
   - Click "Create Family"

2. **Verify Family Creation**
   - You should be redirected to the family dashboard
   - Check that family name and details are displayed
   - Verify you're listed as an admin member

**Expected Results:**
- ✅ Form validation works
- ✅ Family is created successfully
- ✅ You're assigned admin role
- ✅ Redirected to family dashboard
- ✅ Family details are displayed correctly

---

### **Scenario 3: Family Joining**

1. **Get Invitation Code**
   - From the family dashboard, click "Show Invite Code"
   - Copy the family ID (this acts as the invitation code)

2. **Join Family (New User)**
   - Open a new incognito window
   - Go to `http://localhost:3000`
   - Sign up with a different email
   - From dashboard, click "Join Family"
   - Enter the invitation code and your name
   - Click "Join Family"

3. **Verify Joining**
   - You should be redirected to the family dashboard
   - Check that you're listed as a member (not admin)
   - Verify the family details are the same

**Expected Results:**
- ✅ Invitation code is displayed
- ✅ New user can join with the code
- ✅ New user is assigned member role
- ✅ Both users can see the same family
- ✅ Member list shows both users

---

### **Scenario 4: Family Dashboard Features**

1. **Family Header**
   - Verify family name and description are displayed
   - Check currency and timezone information
   - Test "Show Invite Code" button (admin only)

2. **Member Management**
   - Verify all members are listed
   - Check role badges (Admin/Member)
   - Test member removal (admin only)
   - Verify join dates are displayed

3. **Family Stats**
   - Check that stats load (may show 0 initially)
   - Verify the layout and styling
   - Test "Add Expense" and "View All" buttons

**Expected Results:**
- ✅ Family information displays correctly
- ✅ Member list shows all members
- ✅ Role badges work correctly
- ✅ Admin can remove members
- ✅ Stats component loads
- ✅ Navigation buttons work

---

### **Scenario 5: API Testing**

1. **Test Family Creation API**
```bash
curl -X POST http://localhost:3000/api/families \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CLERK_TOKEN" \
  -d '{
    "name": "API Test Family",
    "description": "Testing API",
    "currency": "USD",
    "timezone": "UTC"
  }'
```

2. **Test Family Members API**
```bash
curl -X GET "http://localhost:3000/api/families/members?familyId=FAMILY_ID" \
  -H "Authorization: Bearer YOUR_CLERK_TOKEN"
```

**Expected Results:**
- ✅ API returns proper JSON responses
- ✅ Authentication works
- ✅ Data is saved to database
- ✅ Error handling works

---

## 🐛 Common Issues & Solutions

### **Issue 1: Clerk Authentication Errors**
**Symptoms**: "Cannot find module '@clerk/nextjs'"
**Solution**: 
```bash
npm install @clerk/nextjs @clerk/themes
```

### **Issue 2: Supabase Connection Errors**
**Symptoms**: "Failed to fetch" or database errors
**Solution**:
- Verify your Supabase URL and keys in `.env.local`
- Check that the database migration was run
- Ensure your IP is not blocked in Supabase

### **Issue 3: Form Validation Errors**
**Symptoms**: Forms don't submit or show validation errors
**Solution**:
- Check browser console for JavaScript errors
- Verify all required fields are filled
- Check that Zod validation is working

### **Issue 4: Database Permission Errors**
**Symptoms**: "RLS policy" errors
**Solution**:
- Verify Row Level Security policies are enabled
- Check that user authentication is working
- Ensure user is a member of the family

---

## 📊 Testing Checklist

### **Authentication**
- [ ] Landing page loads
- [ ] User registration works
- [ ] Email verification works
- [ ] Sign in works
- [ ] Sign out works
- [ ] Protected routes redirect properly

### **Family Creation**
- [ ] Create family form loads
- [ ] Form validation works
- [ ] Family is created successfully
- [ ] User becomes admin
- [ ] Redirect to family dashboard

### **Family Joining**
- [ ] Join family form loads
- [ ] Invitation code validation works
- [ ] New user can join family
- [ ] New user becomes member
- [ ] Both users see same family

### **Family Dashboard**
- [ ] Family information displays
- [ ] Member list shows correctly
- [ ] Role badges work
- [ ] Invitation code sharing works
- [ ] Stats component loads
- [ ] Navigation buttons work

### **Member Management**
- [ ] Admin can see remove buttons
- [ ] Member removal works
- [ ] Non-admin can't remove members
- [ ] Member list updates after removal

### **API Endpoints**
- [ ] Family creation API works
- [ ] Family joining API works
- [ ] Member management API works
- [ ] Authentication required
- [ ] Error handling works

---

## 🎯 Success Criteria

Your family management features are working correctly if:

1. **Users can create and join families**
2. **Family information is displayed correctly**
3. **Member management works for admins**
4. **Authentication protects all routes**
5. **Data is properly saved and retrieved**
6. **UI is responsive and user-friendly**

---

## 🚀 Next Steps After Testing

Once testing is complete:

1. **Build Expense Tracking Features**
2. **Add Real-time Updates**
3. **Implement Analytics**
4. **Add Family Settings**
5. **Deploy to Production**

---

*Happy Testing! 🎉*
