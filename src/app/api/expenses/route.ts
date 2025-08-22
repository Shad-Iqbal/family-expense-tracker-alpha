import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { createExpense } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      familyId, 
      amount, 
      category, 
      description, 
      date, 
      budgetId, 
      splitType, 
      splitData 
    } = body

    // Validate required fields
    if (!familyId || !amount || !category || !date) {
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

    // Validate split type if provided
    if (splitType) {
      const validSplitTypes = ['equal', 'percentage', 'fixed', 'individual']
      if (!validSplitTypes.includes(splitType)) {
        return NextResponse.json(
          { error: 'Invalid split type' }, 
          { status: 400 }
        )
      }
    }

    // Create the expense
    const expense = await createExpense({
      family_id: familyId,
      amount,
      category,
      description: description || '',
      date,
      paid_by: userId, // Use current user as default
      budget_id: budgetId || null, // Will be added when database schema is updated
      split_type: splitType || null,
      split_data: splitData || null,
      created_by: userId,
    }, userId)

    return NextResponse.json(expense)
  } catch (error) {
    console.error('Error creating expense:', error)
    return NextResponse.json(
      { error: 'Failed to create expense' }, 
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const familyId = searchParams.get('familyId')

    if (!familyId) {
      return NextResponse.json(
        { error: 'Family ID is required' }, 
        { status: 400 }
      )
    }

    // TODO: Implement getExpenses function
    // const expenses = await getExpenses(familyId, userId)
    
    return NextResponse.json({ expenses: [] })
  } catch (error) {
    console.error('Error fetching expenses:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expenses' }, 
      { status: 500 }
    )
  }
}
