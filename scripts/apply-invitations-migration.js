#!/usr/bin/env node

console.log('🎯 Family Invitations Migration')
console.log('================================')
console.log('')
console.log('This script will help you apply the invitations migration to your Supabase database.')
console.log('')

console.log('📋 Steps to apply the migration:')
console.log('')
console.log('1. Go to your Supabase Dashboard: https://supabase.com/dashboard')
console.log('2. Select your project')
console.log('3. Go to the SQL Editor')
console.log('4. Copy and paste the following SQL:')
console.log('')

// Read the migration file
const fs = require('fs');
const path = require('path');

try {
  const migrationPath = path.join(__dirname, '../supabase/migrations/004_add_invitations.sql');
  const migrationContent = fs.readFileSync(migrationPath, 'utf8');
  
  console.log('```sql');
  console.log(migrationContent);
  console.log('```');
  
  console.log('')
  console.log('5. Click "Run" to execute the migration')
  console.log('6. Wait for the migration to complete')
  console.log('')
  console.log('✅ Migration completed! Your invitation system is now ready.')
  console.log('')
  console.log('🔧 What this migration adds:')
  console.log('   • family_invitations table for storing invitation codes')
  console.log('   • 6-character alphanumeric invitation codes')
  console.log('   • 7-day expiration for invitations')
  console.log('   • Functions for creating and accepting invitations')
  console.log('   • Automatic cleanup of expired invitations')
  console.log('   • Row Level Security policies')
  console.log('')
  
} catch (error) {
  console.error('❌ Error reading migration file:', error.message);
  process.exit(1);
}
