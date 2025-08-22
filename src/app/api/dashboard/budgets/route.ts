import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase-client'

interface Budget {
  id: string
  family_id: string
  name: string
  amount: number
  category: string
  period: string
  start_date: string
  end_date: string
  description?: string
  created_by: string
  created_at: string
  updated_at: string
}

interface BudgetWithSpending extends Budget {
  spent: number
  remaining: number
  status: 'on-track' | 'warning' | 'overspent'
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const familyId = searchParams.get('familyId')
    const category = searchParams.get('category')

    if (!familyId) {
      return NextResponse.json(
        { error: 'Family ID is required' }, 
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()
    
    // Check if user is member of this family
    const { data: member } = await supabase
      .from('family_members')
      .select('*')
      .eq('family_id', familyId)
      .eq('user_id', userId)
      .single()

    if (!member) {
      return NextResponse.json(
        { error: 'Access denied: You are not a member of this family' }, 
        { status: 403 }
      )
    }

    // Build query
    let query = supabase
      .from('budgets')
      .select('*')
      .eq('family_id', familyId)
      .order('created_at', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    const { data: budgets, error } = await query

    if (error) {
      console.error('Error fetching budgets:', error)
      return NextResponse.json(
        { error: 'Failed to fetch budgets' }, 
        { status: 500 }
      )
    }

    // Calculate spending for each budget
    const budgetsWithSpending: BudgetWithSpending[] = await Promise.all(
      (budgets || []).map(async (budget: Budget) => {
        const { data: expenses } = await supabase
          .from('expenses')
          .select('amount')
          .eq('budget_id', budget.id)

        const spent = expenses?.reduce((sum: number, exp: { amount: string }) => sum + parseFloat(exp.amount), 0) || 0
        const remaining = budget.amount - spent
        
        // Calculate status
        let status: 'on-track' | 'warning' | 'overspent' = 'on-track'
        if (spent > budget.amount) {
          status = 'overspent'
        } else if (spent >= budget.amount * 0.8) {
          status = 'warning'
        }

        return {
          ...budget,
          spent,
          remaining,
          status
        }
      })
    )

    return NextResponse.json({ budgets: budgetsWithSpending })
  } catch (error) {
    console.error('Error fetching budgets:', error)
    return NextResponse.json(
      { error: 'Failed to fetch budgets' }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      family_id, 
      name, 
      amount, 
      category, 
      period, 
      description 
    } = body

    // Validate required fields
    if (!family_id || !name || !amount || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      )
    }

    // Validate amount
    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' }, 
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()
    
    // Check if user is admin of this family
    const { data: member } = await supabase
      .from('family_members')
      .select('*')
      .eq('family_id', family_id)
      .eq('user_id', userId)
      .single()

    if (!member || member.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied: Only admins can create budgets' }, 
        { status: 403 }
      )
    }

    // Calculate start and end dates based on period
    const now = new Date()
    let startDate: Date
    let endDate: Date

    switch (period) {
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        break
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
        endDate = new Date(now.getFullYear(), (quarter + 1) * 3, 0)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        endDate = new Date(now.getFullYear(), 11, 31)
        break
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    }

    // Create the budget
    const { data: budget, error } = await supabase
      .from('budgets')
      .insert({
        family_id,
        name,
        amount,
        category,
        period: period || 'month',
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        description: description || '',
        created_by: userId,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating budget:', error)
      return NextResponse.json(
        { error: 'Failed to create budget' }, 
        { status: 500 }
      )
    }

    return NextResponse.json({ budget })
  } catch (error) {
    console.error('Error creating budget:', error)
    return NextResponse.json(
      { error: 'Failed to create budget' }, 
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      id,
      family_id, 
      name, 
      amount, 
      category, 
      period, 
      description 
    } = body

    // Validate required fields
    if (!id || !family_id || !name || !amount || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      )
    }

    // Validate amount
    if (typeof amount !== 'number' || amount <= 0) {
      return NextResponse.json(
        { error: 'Amount must be a positive number' }, 
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()
    
    // Check if user is admin of this family
    const { data: member } = await supabase
      .from('family_members')
      .select('*')
      .eq('family_id', family_id)
      .eq('user_id', userId)
      .single()

    if (!member || member.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied: Only admins can update budgets' }, 
        { status: 403 }
      )
    }

    // Calculate start and end dates based on period
    const now = new Date()
    let startDate: Date
    let endDate: Date

    switch (period) {
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        break
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
        endDate = new Date(now.getFullYear(), (quarter + 1) * 3, 0)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        endDate = new Date(now.getFullYear(), 11, 31)
        break
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    }

    // Update the budget
    const { data: budget, error } = await supabase
      .from('budgets')
      .update({
        name,
        amount,
        category,
        period: period || 'month',
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        description: description || '',
      })
      .eq('id', id)
      .eq('family_id', family_id)
      .select()
      .single()

    if (error) {
      console.error('Error updating budget:', error)
      return NextResponse.json(
        { error: 'Failed to update budget' }, 
        { status: 500 }
      )
    }

    return NextResponse.json({ budget })
  } catch (error) {
    console.error('Error updating budget:', error)
    return NextResponse.json(
      { error: 'Failed to update budget' }, 
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const budgetId = searchParams.get('id')
    const familyId = searchParams.get('familyId')

    if (!budgetId || !familyId) {
      return NextResponse.json(
        { error: 'Budget ID and Family ID are required' }, 
        { status: 400 }
      )
    }

    const supabase = await createServerSupabaseClient()
    
    // Check if user is admin of this family
    const { data: member } = await supabase
      .from('family_members')
      .select('*')
      .eq('family_id', familyId)
      .eq('user_id', userId)
      .single()

    if (!member || member.role !== 'admin') {
      return NextResponse.json(
        { error: 'Access denied: Only admins can delete budgets' }, 
        { status: 403 }
      )
    }

    // Delete the budget
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', budgetId)
      .eq('family_id', familyId)

    if (error) {
      console.error('Error deleting budget:', error)
      return NextResponse.json(
        { error: 'Failed to delete budget' }, 
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting budget:', error)
    return NextResponse.json(
      { error: 'Failed to delete budget' }, 
      { status: 500 }
    )
  }
}
