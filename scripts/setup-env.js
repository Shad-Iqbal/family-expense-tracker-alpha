#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Environment Setup Check\n');

const envPath = path.join(__dirname, '..', '.env.local');
const envExamplePath = path.join(__dirname, '..', 'env.example');

// Check if .env.local exists
if (fs.existsSync(envPath)) {
  console.log('✅ .env.local file exists');
  
  const envContent = fs.readFileSync(envPath, 'utf8');
  
  // Check for required variables
  const checks = {
    supabaseUrl: envContent.includes('NEXT_PUBLIC_SUPABASE_URL=') && !envContent.includes('your_supabase_project_url'),
    supabaseKey: envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY=') && !envContent.includes('your_supabase_anon_key'),
    clerkKey: envContent.includes('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY='),
    clerkSecret: envContent.includes('CLERK_SECRET_KEY='),
  };
  
  console.log('\n📋 Environment Variables Status:');
  console.log(`   Supabase URL: ${checks.supabaseUrl ? '✅ Set' : '❌ Missing or placeholder'}`);
  console.log(`   Supabase Key: ${checks.supabaseKey ? '✅ Set' : '❌ Missing or placeholder'}`);
  console.log(`   Clerk Key: ${checks.clerkKey ? '✅ Set' : '❌ Missing'}`);
  console.log(`   Clerk Secret: ${checks.clerkSecret ? '✅ Set' : '❌ Missing'}`);
  
  if (!checks.supabaseUrl || !checks.supabaseKey) {
    console.log('\n⚠️  Supabase configuration is missing!');
    console.log('\n📋 To fix this:');
    console.log('1. Go to your Supabase project dashboard');
    console.log('2. Navigate to Settings > API');
    console.log('3. Copy the Project URL and anon/public key');
    console.log('4. Update your .env.local file with:');
    console.log('   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co');
    console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_actual_anon_key');
    console.log('\n5. Restart your development server');
  }
  
} else {
  console.log('❌ .env.local file not found');
  console.log('\n📋 To create it:');
  console.log('1. Copy env.example to .env.local:');
  console.log('   cp env.example .env.local');
  console.log('\n2. Update the Supabase configuration in .env.local');
  console.log('3. Restart your development server');
}

console.log('\n🔍 Current .env.local content:');
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  console.log(content);
} else {
  console.log('File does not exist');
}
