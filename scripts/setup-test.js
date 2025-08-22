#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Family Expense Tracker - Test Setup\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '..', '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  
  const envContent = `# Supabase Configuration (REPLACE WITH YOUR VALUES)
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
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local created! Please update with your Supabase credentials.\n');
} else {
  console.log('✅ .env.local already exists\n');
}

// Check if node_modules exists
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  console.log('Run: npm install\n');
} else {
  console.log('✅ Dependencies already installed\n');
}

console.log('📋 Next Steps:');
console.log('1. Update .env.local with your Supabase credentials');
console.log('2. Run: npm install (if not done already)');
console.log('3. Set up Supabase database (see SUPABASE_SETUP.md)');
console.log('4. Run: npm run dev');
console.log('5. Visit: http://localhost:3000');
console.log('6. Follow the testing guide in TESTING_GUIDE.md\n');

console.log('🔗 Useful Links:');
console.log('- Supabase Dashboard: https://supabase.com/dashboard');
console.log('- Clerk Dashboard: https://dashboard.clerk.com');
console.log('- Testing Guide: TESTING_GUIDE.md');
console.log('- Supabase Setup: SUPABASE_SETUP.md\n');

console.log('🎯 Quick Test Checklist:');
console.log('□ Create Supabase project');
console.log('□ Run database migration');
console.log('□ Update environment variables');
console.log('□ Start development server');
console.log('□ Test user registration');
console.log('□ Test family creation');
console.log('□ Test family joining');
console.log('□ Test member management\n');

console.log('Happy Testing! 🎉');
