#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');

console.log('🧪 Testing Database Migration...\n');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase environment variables not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testTables() {
  const tables = [
    { name: 'families', description: 'Family information' },
    { name: 'family_members', description: 'Family member relationships' },
    { name: 'expenses', description: 'Expense records' },
    { name: 'categories', description: 'Expense categories' }
  ];

  console.log('🔍 Checking database tables...\n');

  for (const table of tables) {
    try {
      const { data, error } = await supabase
        .from(table.name)
        .select('count')
        .limit(1);

      if (error) {
        console.log(`❌ Table ${table.name}: ${error.message}`);
      } else {
        console.log(`✅ Table ${table.name}: ${table.description}`);
      }
    } catch (err) {
      console.log(`❌ Table ${table.name}: ${err.message}`);
    }
  }
}

async function testFunctions() {
  console.log('\n🔍 Checking database functions...\n');

  try {
    // Test the create_default_categories function by creating a test family
    const { data: family, error: familyError } = await supabase
      .from('families')
      .insert({
        name: 'Test Family',
        description: 'Test family for migration verification',
        currency: 'BDT',
        timezone: 'Asia/Dhaka'
      })
      .select()
      .single();

    if (familyError) {
      console.log(`❌ Family creation: ${familyError.message}`);
    } else {
      console.log('✅ Family creation: Works correctly');
      
      // Check if default categories were created
      const { data: categories, error: catError } = await supabase
        .from('categories')
        .select('name, is_default')
        .eq('family_id', family.id);

      if (catError) {
        console.log(`❌ Default categories: ${catError.message}`);
      } else {
        console.log(`✅ Default categories: ${categories.length} categories created`);
        console.log('   Default categories:', categories.filter(c => c.is_default).map(c => c.name).join(', '));
      }

      // Clean up test data
      await supabase.from('families').delete().eq('id', family.id);
      console.log('🧹 Test data cleaned up');
    }
  } catch (err) {
    console.log(`❌ Function test: ${err.message}`);
  }
}

async function main() {
  await testTables();
  await testFunctions();
  
  console.log('\n🎉 Migration test completed!');
  console.log('\n📋 Next steps:');
  console.log('1. Restart your development server: npm run dev');
  console.log('2. Test creating a family with BDT currency');
  console.log('3. Test adding family members');
  console.log('4. Test the full application flow');
}

main().catch(console.error);
