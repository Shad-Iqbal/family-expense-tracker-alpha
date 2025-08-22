#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Dependencies and Configuration Issues\n');

try {
  // Step 1: Clear cache and node_modules
  console.log('1. Clearing cache and node_modules...');
  execSync('rm -rf .next', { stdio: 'inherit' });
  execSync('rm -rf node_modules', { stdio: 'inherit' });
  execSync('rm -f package-lock.json', { stdio: 'inherit' });
  console.log('   ✅ Cache cleared\n');

  // Step 2: Install dependencies
  console.log('2. Installing dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('   ✅ Dependencies installed\n');

  // Step 3: Install specific Clerk packages if missing
  console.log('3. Ensuring Clerk packages are installed...');
  try {
    execSync('npm install @clerk/nextjs @clerk/themes', { stdio: 'inherit' });
    console.log('   ✅ Clerk packages installed\n');
  } catch (error) {
    console.log('   ⚠️  Clerk packages may already be installed\n');
  }

  // Step 4: Check if .env.local exists
  console.log('4. Checking environment configuration...');
  const envPath = path.join(__dirname, '..', '.env.local');
  if (fs.existsSync(envPath)) {
    console.log('   ✅ .env.local exists');
    const envContent = fs.readFileSync(envPath, 'utf8');
    if (envContent.includes('NEXT_PUBLIC_SUPABASE_URL=') && 
        envContent.includes('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=')) {
      console.log('   ✅ Environment variables configured\n');
    } else {
      console.log('   ⚠️  Please check your .env.local file\n');
    }
  } else {
    console.log('   ❌ .env.local not found');
    console.log('   💡 Run: node scripts/setup-test.js\n');
  }

  // Step 5: TypeScript check
  console.log('5. Checking TypeScript compilation...');
  try {
    execSync('npx tsc --noEmit', { stdio: 'pipe' });
    console.log('   ✅ TypeScript compilation successful\n');
  } catch (error) {
    console.log('   ⚠️  TypeScript compilation issues detected');
    console.log('   💡 Check for import/type errors\n');
  }

  console.log('🎉 Setup complete! Now try:');
  console.log('   npm run dev');
  console.log('\n📋 If you still have issues:');
  console.log('1. Check that your .env.local has correct Supabase and Clerk keys');
  console.log('2. Make sure your Supabase database is set up');
  console.log('3. Verify Clerk is configured properly');
  console.log('4. Check the terminal output for specific error messages');

} catch (error) {
  console.error('❌ Error during setup:', error.message);
  console.log('\n🔧 Manual steps to try:');
  console.log('1. npm install');
  console.log('2. npm install @clerk/nextjs @clerk/themes');
  console.log('3. npm run dev');
}
