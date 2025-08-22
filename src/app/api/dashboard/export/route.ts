import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamiliesByUserId, getExpensesByFamily } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { format = 'csv', familyId, startDate, endDate } = await request.json()

    // Get families for the user
    const families = familyId 
      ? await getFamiliesByUserId(userId).then(fams => fams.filter(f => f.id === familyId))
      : await getFamiliesByUserId(userId)

    if (families.length === 0) {
      return NextResponse.json({ error: 'No families found' }, { status: 404 })
    }

    // Collect all expenses
    const allExpenses = []
    for (const family of families) {
      const expenses = await getExpensesByFamily(family.id, userId, {
        startDate: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // Last 30 days
        endDate: endDate || new Date().toISOString()
      })
      
      allExpenses.push(...expenses.map(expense => ({
        ...expense,
        family_name: family.name,
        family_currency: family.currency
      })))
    }

    if (format === 'csv') {
      return generateCSV(allExpenses)
    } else if (format === 'json') {
      return NextResponse.json({
        success: true,
        data: allExpenses,
        metadata: {
          totalExpenses: allExpenses.length,
          totalAmount: allExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0),
          dateRange: { startDate, endDate },
          families: families.map(f => ({ id: f.id, name: f.name }))
        }
      })
    } else {
      return NextResponse.json({ error: 'Unsupported format' }, { status: 400 })
    }
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json(
      { error: 'Failed to export data' },
      { status: 500 }
    )
  }
}

function generateCSV(expenses: any[]) {
  if (expenses.length === 0) {
    return NextResponse.json({ error: 'No data to export' }, { status: 404 })
  }

  // Define CSV headers
  const headers = [
    'Date',
    'Family',
    'Category',
    'Description',
    'Amount',
    'Currency',
    'Paid By',
    'Split Type',
    'Created At'
  ]

  // Generate CSV content
  const csvContent = [
    headers.join(','),
    ...expenses.map(expense => [
      expense.date,
      `"${expense.family_name}"`,
      `"${expense.category}"`,
      `"${expense.description || ''}"`,
      expense.amount,
      expense.family_currency,
      `"${expense.paid_by || ''}"`,
      expense.split_type || 'equal',
      expense.created_at
    ].join(','))
  ].join('\n')

  // Return CSV file
  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="expenses-${new Date().toISOString().split('T')[0]}.csv"`
    }
  })
}
