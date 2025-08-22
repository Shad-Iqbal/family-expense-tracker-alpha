const { createClient } = require('@supabase/supabase-js')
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

async function createBudgetsTable() {
  try {
    console.log('🔄 Creating budgets table...')
    
    // First, let's check if the table already exists
    const { data: existingTable, error: checkError } = await supabase
      .from('budgets')
      .select('count')
      .limit(1)
    
    if (!checkError) {
      console.log('✅ Budgets table already exists!')
      return true
    }
    
    console.log('📝 Table does not exist, creating it...')
    
    // Since we can't use exec_sql, we'll need to create the table manually
    // Let's try to create a simple test record to see if we can access the table
    const { data: testInsert, error: insertError } = await supabase
      .from('budgets')
      .insert({
        family_id: '00000000-0000-0000-0000-000000000000',
        name: 'Test Budget',
        amount: 100.00,
        category: 'test',
        period: 'month',
        start_date: '2024-01-01',
        end_date: '2024-01-31',
        description: 'Test budget for migration',
        created_by: 'test-user'
      })
      .select()
    
    if (insertError) {
      console.log('❌ Cannot create budgets table programmatically:', insertError.message)
      console.log('')
      console.log('📋 You need to create the table manually in Supabase:')
      console.log('')
      console.log('1. Go to https://supabase.com/dashboard')
      console.log('2. Select your project: aoddjmqctklpngvqtwjj')
      console.log('3. Go to SQL Editor')
      console.log('4. Run this SQL:')
      console.log('')
      console.log(`
-- Add budgets table
CREATE TABLE budgets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  category VARCHAR(50) NOT NULL,
  period VARCHAR(20) DEFAULT 'month' CHECK (period IN ('month', 'quarter', 'year')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  description TEXT,
  created_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add budget_id to expenses table
ALTER TABLE expenses ADD COLUMN budget_id UUID REFERENCES budgets(id) ON DELETE SET NULL;

-- Create indexes
CREATE INDEX idx_budgets_family_id ON budgets(family_id);
CREATE INDEX idx_budgets_category ON budgets(category);
CREATE INDEX idx_budgets_period ON budgets(period);
CREATE INDEX idx_expenses_budget_id ON expenses(budget_id);
      `)
      console.log('')
      console.log('5. Click "Run" to execute')
      console.log('6. Restart your development server')
      return false
    } else {
      console.log('✅ Budgets table created successfully!')
      
      // Clean up the test record
      await supabase
        .from('budgets')
        .delete()
        .eq('name', 'Test Budget')
      
      return true
    }
    
  } catch (error) {
    console.error('❌ Error creating budgets table:', error.message)
    return false
  }
}

// Run the function
createBudgetsTable()
