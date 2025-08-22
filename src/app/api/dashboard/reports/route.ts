import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamiliesByUserId, getExpensesByFamily } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const {
      reportType = 'expense_summary',
      familyId,
      startDate,
      endDate
    } = await request.json()

    // Get families for the user
    const families = familyId 
      ? await getFamiliesByUserId(userId).then(fams => fams.filter(f => f.id === familyId))
      : await getFamiliesByUserId(userId)

    if (families.length === 0) {
      return NextResponse.json({ error: 'No families found' }, { status: 404 })
    }

    let reportData: any = {}

    switch (reportType) {
      case 'expense_summary':
        reportData = await generateExpenseSummary(families, userId, startDate, endDate)
        break
      case 'category_breakdown':
        reportData = await generateCategoryBreakdown(families, userId, startDate, endDate)
        break
      default:
        return NextResponse.json({ error: 'Invalid report type' }, { status: 400 })
    }

    // Add metadata
    reportData.metadata = {
      reportType,
      generatedAt: new Date().toISOString(),
      dateRange: { startDate, endDate },
      families: families.map(f => ({ id: f.id, name: f.name })),
      generatedBy: userId
    }

    return NextResponse.json({
      success: true,
      report: reportData
    })
  } catch (error) {
    console.error('Generate report error:', error)
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    )
  }
}

async function generateExpenseSummary(families: any[], userId: string, startDate: string, endDate: string) {
  const summary = {
    totalExpenses: 0,
    totalAmount: 0,
    averageAmount: 0,
    expensesByFamily: [] as Array<{
      familyId: string;
      familyName: string;
      expenseCount: number;
      totalAmount: number;
      averageAmount: number;
    }>
  }

  for (const family of families) {
    const expenses = await getExpensesByFamily(family.id, userId, { startDate, endDate })
    
    const familySummary = {
      familyId: family.id,
      familyName: family.name,
      expenseCount: expenses.length,
      totalAmount: expenses.reduce((sum, exp) => sum + Number(exp.amount), 0),
      averageAmount: expenses.length > 0 ? expenses.reduce((sum, exp) => sum + Number(exp.amount), 0) / expenses.length : 0
    }

    summary.expensesByFamily.push(familySummary)
    summary.totalExpenses += expenses.length
    summary.totalAmount += familySummary.totalAmount
  }

  summary.averageAmount = summary.totalExpenses > 0 ? summary.totalAmount / summary.totalExpenses : 0

  return summary
}

async function generateCategoryBreakdown(families: any[], userId: string, startDate: string, endDate: string) {
  const categoryData: Record<string, { amount: number; count: number }> = {}

  for (const family of families) {
    const expenses = await getExpensesByFamily(family.id, userId, { startDate, endDate })
    
    for (const expense of expenses) {
      const category = expense.category
      if (!categoryData[category]) {
        categoryData[category] = { amount: 0, count: 0 }
      }
      
      categoryData[category].amount += Number(expense.amount)
      categoryData[category].count += 1
    }
  }

  const breakdown = Object.entries(categoryData).map(([category, data]) => ({
    category,
    amount: data.amount,
    count: data.count,
    percentage: 0
  }))

  const totalAmount = breakdown.reduce((sum, item) => sum + item.amount, 0)
  breakdown.forEach(item => {
    item.percentage = totalAmount > 0 ? (item.amount / totalAmount) * 100 : 0
  })

  return {
    breakdown: breakdown.sort((a, b) => b.amount - a.amount),
    totalAmount,
    totalExpenses: breakdown.reduce((sum, item) => sum + item.count, 0)
  }
}
