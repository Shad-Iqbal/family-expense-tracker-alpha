import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getRecurringExpenses, createRecurringExpense } from '@/lib/database'

interface RecurringExpensesRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RecurringExpensesRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const recurringExpenses = await getRecurringExpenses(params.id, userId)
    return NextResponse.json(recurringExpenses)
  } catch (error) {
    console.error('Error fetching recurring expenses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recurring expenses' }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: RecurringExpensesRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      name, 
      amount, 
      category, 
      description, 
      frequency, 
      interval, 
      start_date, 
      end_date, 
      split_type, 
      split_data 
    } = body

    // Validate required fields
    if (!name || !amount || !category || !frequency || !start_date) {
      return NextResponse.json(
        { error: 'Missing required fields' }, 
        { status: 400 }
      )
    }

    // Calculate next due date
    const startDate = new Date(start_date)
    let nextDueDate = new Date(startDate)
    
    switch (frequency) {
      case 'daily':
        nextDueDate.setDate(startDate.getDate() + (interval || 1))
        break
      case 'weekly':
        nextDueDate.setDate(startDate.getDate() + (interval || 1) * 7)
        break
      case 'monthly':
        nextDueDate.setMonth(startDate.getMonth() + (interval || 1))
        break
      case 'yearly':
        nextDueDate.setFullYear(startDate.getFullYear() + (interval || 1))
        break
      default:
        return NextResponse.json(
          { error: 'Invalid frequency' }, 
          { status: 400 }
        )
    }

    const recurringExpense = await createRecurringExpense({
      family_id: params.id,
      name,
      amount: parseFloat(amount),
      category,
      description,
      frequency,
      interval: interval || 1,
      start_date: start_date,
      end_date: end_date || null,
      next_due_date: nextDueDate.toISOString().split('T')[0],
      split_type: split_type || 'equal',
      split_data: split_data || null,
      created_by: userId
    }, userId)

    return NextResponse.json(recurringExpense)
  } catch (error) {
    console.error('Error creating recurring expense:', error)
    return NextResponse.json(
      { error: 'Failed to create recurring expense' }, 
      { status: 500 }
    )
  }
}
