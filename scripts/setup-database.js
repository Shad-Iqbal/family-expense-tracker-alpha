#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

console.log('🗄️  Database Setup Check\n');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase environment variables not found');
  console.log('Please check your .env.local file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDatabase() {
  try {
    console.log('🔍 Checking database connection...');
    
    // Test connection
    const { data, error } = await supabase
      .from('families')
      .select('count')
      .limit(1);
    
    if (error) {
      console.log('❌ Database connection failed:', error.message);
      
      if (error.message.includes('relation "families" does not exist')) {
        console.log('\n📋 The database schema needs to be created!');
        console.log('\n🔧 To fix this:');
        console.log('1. Go to your Supabase project dashboard');
        console.log('2. Navigate to SQL Editor');
        console.log('3. Run the migration script from supabase/migrations/001_initial_schema.sql');
        console.log('4. Or use the Supabase CLI:');
        console.log('   npx supabase db push');
      }
      
      return false;
    }
    
    console.log('✅ Database connection successful');
    console.log('✅ Families table exists');
    
    // Check other tables
    const tables = ['family_members', 'expenses', 'categories'];
    
    for (const table of tables) {
      const { error: tableError } = await supabase
        .from(table)
        .select('count')
        .limit(1);
      
      if (tableError) {
        console.log(`❌ Table ${table} missing:`, tableError.message);
      } else {
        console.log(`✅ Table ${table} exists`);
      }
    }
    
    return true;
    
  } catch (error) {
    console.log('❌ Error checking database:', error.message);
    return false;
  }
}

async function runMigration() {
  try {
    console.log('\n📝 Running database migration...');
    
    const migrationPath = path.join(__dirname, '..', 'supabase', 'migrations', '001_initial_schema.sql');
    
    if (!fs.existsSync(migrationPath)) {
      console.log('❌ Migration file not found:', migrationPath);
      return false;
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    for (const statement of statements) {
      if (statement.trim()) {
        const { error } = await supabase.rpc('exec_sql', { sql: statement });
        if (error) {
          console.log('⚠️  Statement failed:', error.message);
        }
      }
    }
    
    console.log('✅ Migration completed');
    return true;
    
  } catch (error) {
    console.log('❌ Migration failed:', error.message);
    return false;
  }
}

async function main() {
  const dbExists = await checkDatabase();
  
  if (!dbExists) {
    console.log('\n🔄 Attempting to run migration...');
    await runMigration();
    
    // Check again
    console.log('\n🔍 Re-checking database...');
    await checkDatabase();
  }
  
  console.log('\n📋 Next steps:');
  console.log('1. If tables are missing, run the migration manually in Supabase dashboard');
  console.log('2. Restart your development server');
  console.log('3. Test the family creation again');
}

main().catch(console.error);
