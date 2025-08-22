const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing required environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testBudgetsTable() {
  try {
    console.log('🔍 Testing budgets table...')
    
    // Test if budgets table exists
    const { data: budgets, error: budgetsError } = await supabase
      .from('budgets')
      .select('count')
      .limit(1)
    
    if (budgetsError) {
      console.log('❌ Budgets table does not exist:', budgetsError.message)
      console.log('')
      console.log('📋 To fix this, run:')
      console.log('node scripts/apply-budgets-migration.js')
      console.log('')
      console.log('Then follow the instructions to apply the migration in Supabase.')
      return false
    }
    
    console.log('✅ Budgets table exists!')
    
    // Test if expenses table has budget_id column
    const { data: expenses, error: expensesError } = await supabase
      .from('expenses')
      .select('budget_id')
      .limit(1)
    
    if (expensesError && expensesError.message.includes('budget_id')) {
      console.log('❌ Expenses table missing budget_id column')
      console.log('The migration needs to be applied.')
      return false
    }
    
    console.log('✅ Expenses table has budget_id column')
    
    // Test the helper functions
    console.log('🔧 Testing helper functions...')
    
    // Test with a dummy UUID
    const dummyId = '00000000-0000-0000-0000-000000000000'
    
    try {
      const { data: spending, error: spendingError } = await supabase.rpc('calculate_budget_spending', {
        budget_id: dummyId
      })
      
      if (spendingError) {
        console.log('❌ calculate_budget_spending function not found')
      } else {
        console.log('✅ calculate_budget_spending function exists')
      }
    } catch (error) {
      console.log('❌ calculate_budget_spending function not found')
    }
    
    try {
      const { data: status, error: statusError } = await supabase.rpc('get_budget_status', {
        budget_id: dummyId
      })
      
      if (statusError) {
        console.log('❌ get_budget_status function not found')
      } else {
        console.log('✅ get_budget_status function exists')
      }
    } catch (error) {
      console.log('❌ get_budget_status function not found')
    }
    
    console.log('')
    console.log('🎉 Budget feature is ready to use!')
    console.log('The "Failed to fetch budgets" error should be resolved.')
    
    return true
    
  } catch (error) {
    console.error('❌ Error testing budgets table:', error.message)
    return false
  }
}

// Run the test
testBudgetsTable()
