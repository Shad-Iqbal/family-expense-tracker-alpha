import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const familyId = searchParams.get('familyId')
    const status = searchParams.get('status') // active, paused, completed

    let query = supabase
      .from('recurring_expenses')
      .select(`
        *,
        families!inner(name, currency),
        family_members!inner(user_id)
      `)
      .eq('family_members.user_id', userId)

    if (familyId) {
      query = query.eq('family_id', familyId)
    }

    if (status) {
      query = query.eq('status', status)
    }

    const { data: recurringExpenses, error } = await query

    if (error) throw error

    // Calculate next due dates and process overdue expenses
    const processedExpenses = recurringExpenses?.map(expense => {
      const nextDueDate = calculateNextDueDate(expense)
      const isOverdue = new Date(nextDueDate) < new Date()
      
      return {
        ...expense,
        next_due_date: nextDueDate,
        is_overdue: isOverdue,
        days_until_due: Math.ceil((new Date(nextDueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
      }
    }) || []

    return NextResponse.json({
      success: true,
      recurringExpenses: processedExpenses,
      summary: {
        total: processedExpenses.length,
        active: processedExpenses.filter(e => e.status === 'active').length,
        overdue: processedExpenses.filter(e => e.is_overdue).length,
        totalMonthlyValue: processedExpenses
          .filter(e => e.status === 'active')
          .reduce((sum, e) => sum + Number(e.amount), 0)
      }
    })
  } catch (error) {
    console.error('Get recurring expenses error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recurring expenses' },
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

    const {
      family_id,
      name,
      amount,
      category,
      description,
      frequency,
      interval,
      start_date,
      end_date,
      split_type,
      split_data,
      status = 'active'
    } = await request.json()

    // Validate required fields
    if (!family_id || !name || !amount || !frequency || !start_date) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Calculate next due date
    const nextDueDate = calculateNextDueDate({
      start_date,
      frequency,
      interval,
      last_processed_date: null
    })

    // Create recurring expense
    const { data, error } = await supabase
      .from('recurring_expenses')
      .insert({
        family_id,
        name,
        amount,
        category,
        description,
        frequency,
        interval,
        start_date,
        end_date,
        next_due_date: nextDueDate,
        split_type,
        split_data,
        status,
        created_by: userId,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      recurringExpense: data
    })
  } catch (error) {
    console.error('Create recurring expense error:', error)
    return NextResponse.json(
      { error: 'Failed to create recurring expense' },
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

    const { id, ...updates } = await request.json()

    if (!id) {
      return NextResponse.json({ error: 'Recurring expense ID is required' }, { status: 400 })
    }

    // Recalculate next due date if frequency/interval changed
    if (updates.frequency || updates.interval) {
      const { data: existing } = await supabase
        .from('recurring_expenses')
        .select('*')
        .eq('id', id)
        .single()

      if (existing) {
        updates.next_due_date = calculateNextDueDate({
          ...existing,
          ...updates
        })
      }
    }

    // Update recurring expense
    const { data, error } = await supabase
      .from('recurring_expenses')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      recurringExpense: data
    })
  } catch (error) {
    console.error('Update recurring expense error:', error)
    return NextResponse.json(
      { error: 'Failed to update recurring expense' },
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
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Recurring expense ID is required' }, { status: 400 })
    }

    // Delete recurring expense
    const { error } = await supabase
      .from('recurring_expenses')
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: 'Recurring expense deleted successfully'
    })
  } catch (error) {
    console.error('Delete recurring expense error:', error)
    return NextResponse.json(
      { error: 'Failed to delete recurring expense' },
      { status: 500 }
    )
  }
}

function calculateNextDueDate(recurringExpense: any): string {
  const { start_date, frequency, interval, last_processed_date } = recurringExpense
  
  const startDate = new Date(start_date)
  const baseDate = last_processed_date ? new Date(last_processed_date) : startDate
  const nextDate = new Date(baseDate)

  switch (frequency) {
    case 'daily':
      nextDate.setDate(nextDate.getDate() + (interval || 1))
      break
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + (interval || 1) * 7)
      break
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + (interval || 1))
      break
    case 'yearly':
      nextDate.setFullYear(nextDate.getFullYear() + (interval || 1))
      break
    default:
      nextDate.setDate(nextDate.getDate() + 1)
  }

  return nextDate.toISOString()
}
