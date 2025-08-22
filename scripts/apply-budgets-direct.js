const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')
const path = require('path')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables')
  console.error('Please check your .env.local file has:')
  console.error('- NEXT_PUBLIC_SUPABASE_URL')
  console.error('- SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function applyBudgetsMigration() {
  try {
    console.log('🔄 Applying budgets migration directly...')
    
    // Read the migration file
    const migrationPath = path.join(__dirname, '../supabase/migrations/002_add_budgets.sql')
    
    if (!fs.existsSync(migrationPath)) {
      console.error('❌ Migration file not found:', migrationPath)
      process.exit(1)
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'))
    
    console.log(`📝 Found ${statements.length} SQL statements to execute`)
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (statement.trim()) {
        console.log(`🔄 Executing statement ${i + 1}/${statements.length}...`)
        
        try {
          const { error } = await supabase.rpc('exec_sql', { sql: statement })
          if (error) {
            console.log(`⚠️  Statement ${i + 1} failed:`, error.message)
            // Continue with other statements
          } else {
            console.log(`✅ Statement ${i + 1} executed successfully`)
          }
        } catch (err) {
          console.log(`⚠️  Statement ${i + 1} failed:`, err.message)
          // Continue with other statements
        }
      }
    }
    
    console.log('')
    console.log('🎉 Migration completed!')
    console.log('')
    console.log('🧪 Testing the migration...')
    
    // Test if the table was created
    const { data: testData, error: testError } = await supabase
      .from('budgets')
      .select('count')
      .limit(1)
    
    if (testError) {
      console.log('❌ Budgets table still not accessible:', testError.message)
      console.log('')
      console.log('📋 You may need to apply the migration manually:')
      console.log('1. Go to your Supabase dashboard')
      console.log('2. Navigate to SQL Editor')
      console.log('3. Run the migration SQL manually')
    } else {
      console.log('✅ Budgets table is now accessible!')
      console.log('🎉 The "Failed to fetch budgets" error should be resolved.')
    }
    
  } catch (error) {
    console.error('❌ Error applying migration:', error.message)
    console.log('')
    console.log('📋 Fallback: Apply migration manually')
    console.log('1. Go to https://supabase.com/dashboard')
    console.log('2. Select your project: aoddjmqctklpngvqtwjj')
    console.log('3. Go to SQL Editor')
    console.log('4. Run the migration SQL manually')
  }
}

// Run the migration
applyBudgetsMigration()
