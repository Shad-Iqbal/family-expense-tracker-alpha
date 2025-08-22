#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔧 Family Expense Tracker - Troubleshooting\n');

// Check 1: Environment file
console.log('1. Checking environment file...');
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  const hasSupabaseUrl = envContent.includes('NEXT_PUBLIC_SUPABASE_URL=');
  const hasSupabaseKey = envContent.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY=');
  const hasClerkKey = envContent.includes('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=');
  
  console.log(`   ✅ .env.local exists`);
  console.log(`   ${hasSupabaseUrl ? '✅' : '❌'} Supabase URL configured`);
  console.log(`   ${hasSupabaseKey ? '✅' : '❌'} Supabase Key configured`);
  console.log(`   ${hasClerkKey ? '✅' : '❌'} Clerk Key configured`);
  
  if (!hasSupabaseUrl || !hasSupabaseKey) {
    console.log('   ⚠️  Please update your Supabase credentials in .env.local');
  }
} else {
  console.log('   ❌ .env.local not found');
  console.log('   💡 Run: node scripts/setup-test.js');
}

// Check 2: Dependencies
console.log('\n2. Checking dependencies...');
const nodeModulesPath = path.join(__dirname, '..', 'node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('   ✅ node_modules exists');
  
  // Check key dependencies
  const keyDeps = [
    'next',
    '@clerk/nextjs',
    '@supabase/supabase-js',
    'react',
    'typescript'
  ];
  
  keyDeps.forEach(dep => {
    const depPath = path.join(nodeModulesPath, dep);
    if (fs.existsSync(depPath)) {
      console.log(`   ✅ ${dep} installed`);
    } else {
      console.log(`   ❌ ${dep} missing`);
    }
  });
} else {
  console.log('   ❌ node_modules not found');
  console.log('   💡 Run: npm install');
}

// Check 3: Essential files
console.log('\n3. Checking essential files...');
const essentialFiles = [
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/app/globals.css',
  'next.config.js',
  'tsconfig.json',
  'tailwind.config.js',
  'postcss.config.js'
];

essentialFiles.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} missing`);
  }
});

// Check 4: Port availability
console.log('\n4. Checking port 3000...');
try {
  const result = execSync('lsof -ti:3000', { encoding: 'utf8' });
  if (result.trim()) {
    console.log('   ⚠️  Port 3000 is in use by another process');
    console.log('   💡 Try: npm run dev -- -p 3001');
  } else {
    console.log('   ✅ Port 3000 is available');
  }
} catch (error) {
  console.log('   ✅ Port 3000 is available');
}

// Check 5: TypeScript compilation
console.log('\n5. Checking TypeScript compilation...');
try {
  execSync('npx tsc --noEmit', { cwd: path.join(__dirname, '..'), stdio: 'pipe' });
  console.log('   ✅ TypeScript compilation successful');
} catch (error) {
  console.log('   ❌ TypeScript compilation failed');
  console.log('   💡 Check for import/type errors');
}

console.log('\n🔧 Troubleshooting Steps:');
console.log('1. Make sure all dependencies are installed: npm install');
console.log('2. Check your .env.local has correct Supabase and Clerk keys');
console.log('3. Try starting the server: npm run dev');
console.log('4. Check the terminal output for specific error messages');
console.log('5. If port 3000 is busy, try: npm run dev -- -p 3001');

console.log('\n🚨 Common Issues:');
console.log('- Missing dependencies: Run npm install');
console.log('- Wrong environment variables: Check .env.local');
console.log('- Port already in use: Use different port');
console.log('- TypeScript errors: Check import statements');
console.log('- Clerk/Supabase connection: Verify API keys');

console.log('\n📞 If issues persist:');
console.log('- Check the terminal output when running npm run dev');
console.log('- Look for specific error messages');
console.log('- Verify your Supabase project is set up correctly');
console.log('- Ensure Clerk is configured properly');

console.log('\nHappy Troubleshooting! 🛠️');
