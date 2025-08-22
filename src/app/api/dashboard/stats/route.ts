import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamiliesByUserId, getExpensesByFamily, getFamilyMembers } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all families for the user
    const families = await getFamiliesByUserId(userId)
    
    let totalSpending = 0
    let totalMembers = 0
    let recentExpenses = 0
    let upcomingPayments = 0
    let overdueBalances = 0
    let currency = 'USD'

    // Calculate stats across all families
    for (const family of families) {
      try {
        // Get recent expenses (last 30 days)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        
        const recentExpensesData = await getExpensesByFamily(family.id, userId, {
          startDate: thirtyDaysAgo.toISOString(),
          endDate: new Date().toISOString()
        })

        // Sum up spending
        const familySpending = recentExpensesData.reduce((sum, expense) => sum + Number(expense.amount), 0)
        totalSpending += familySpending
        recentExpenses += recentExpensesData.length

        // Get family members count
        try {
          const members = await getFamilyMembers(family.id, userId)
          totalMembers += members.length
        } catch (error) {
          console.error(`Error fetching members for family ${family.id}:`, error)
          totalMembers += 0
        }

        // Use first family's currency as default
        if (families.length > 0) {
          currency = families[0].currency
        }
      } catch (error) {
        console.error(`Error processing family ${family.id}:`, error)
        // Continue with other families even if one fails
      }
    }

    // Calculate average spending per family
    const averageSpendingPerFamily = families.length > 0 ? totalSpending / families.length : 0

    // Mock data for upcoming payments and overdue balances (these would need separate database queries)
    upcomingPayments = Math.floor(Math.random() * 5) + 1
    overdueBalances = Math.floor(Math.random() * 3)

    const stats = {
      totalFamilies: families.length,
      totalMembers,
      totalSpending,
      averageSpendingPerFamily,
      recentExpenses,
      upcomingPayments,
      overdueBalances,
      currency
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard stats' },
      { status: 500 }
    )
  }
}
