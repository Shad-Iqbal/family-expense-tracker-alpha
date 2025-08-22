const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing required environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testBudgetCreation() {
  try {
    console.log('🧪 Testing budget creation...')
    
    // First, let's get a family ID to test with
    const { data: families, error: familiesError } = await supabase
      .from('families')
      .select('id, name')
      .limit(1)
    
    if (familiesError) {
      console.log('❌ Error fetching families:', familiesError.message)
      return
    }
    
    if (!families || families.length === 0) {
      console.log('❌ No families found. Please create a family first.')
      return
    }
    
    const familyId = families[0].id
    console.log(`✅ Using family: ${families[0].name} (${familyId})`)
    
    // Test creating a budget
    const testBudget = {
      family_id: familyId,
      name: 'Test Budget',
      amount: 1000.00,
      category: 'Food & Dining',
      period: 'month',
      start_date: '2024-01-01',
      end_date: '2024-01-31',
      description: 'Test budget for API testing',
      created_by: 'test-user'
    }
    
    console.log('📝 Creating test budget...')
    const { data: newBudget, error: createError } = await supabase
      .from('budgets')
      .insert(testBudget)
      .select()
      .single()
    
    if (createError) {
      console.log('❌ Error creating budget:', createError.message)
      return
    }
    
    console.log('✅ Budget created successfully!')
    console.log('📋 Budget details:', {
      id: newBudget.id,
      name: newBudget.name,
      amount: newBudget.amount,
      category: newBudget.category
    })
    
    // Test fetching the budget
    console.log('🔍 Fetching created budget...')
    const { data: fetchedBudget, error: fetchError } = await supabase
      .from('budgets')
      .select('*')
      .eq('id', newBudget.id)
      .single()
    
    if (fetchError) {
      console.log('❌ Error fetching budget:', fetchError.message)
    } else {
      console.log('✅ Budget fetched successfully!')
    }
    
    // Clean up - delete the test budget
    console.log('🧹 Cleaning up test budget...')
    const { error: deleteError } = await supabase
      .from('budgets')
      .delete()
      .eq('id', newBudget.id)
    
    if (deleteError) {
      console.log('⚠️  Error deleting test budget:', deleteError.message)
    } else {
      console.log('✅ Test budget deleted successfully!')
    }
    
    console.log('')
    console.log('🎉 Budget creation test completed successfully!')
    console.log('The "Create budget" button should now work properly.')
    
  } catch (error) {
    console.error('❌ Error testing budget creation:', error.message)
  }
}

// Run the test
testBudgetCreation()
