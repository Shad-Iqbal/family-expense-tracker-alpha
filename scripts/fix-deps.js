#!/usr/bin/env node

const { execSync } = require('child_process');

console.log('🔧 Fixing Dependency Conflict...\n');

try {
  // Clear everything first
  console.log('1. Clearing cache and dependencies...');
  execSync('rm -rf .next node_modules package-lock.json', { stdio: 'inherit' });
  console.log('   ✅ Cleared\n');

  // Install with legacy peer deps to resolve conflicts
  console.log('2. Installing dependencies with legacy peer deps...');
  execSync('npm install --legacy-peer-deps', { stdio: 'inherit' });
  console.log('   ✅ Dependencies installed\n');

  console.log('🎉 Fixed! Now try:');
  console.log('   npm run dev');

} catch (error) {
  console.error('❌ Error:', error.message);
  console.log('\n🔧 Alternative fix:');
  console.log('npm install --force');
}
