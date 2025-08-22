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
    const enhancedFamilies = []

    // Enhance each family with additional data
    for (const family of families) {
      try {
        // Get family members
        const members = await getFamilyMembers(family.id, userId)
        const memberCount = members.length

        // Get recent expenses (last 30 days)
        const thirtyDaysAgo = new Date()
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
        
        const recentExpenses = await getExpensesByFamily(family.id, userId, {
          startDate: thirtyDaysAgo.toISOString(),
          endDate: new Date().toISOString()
        })

        // Calculate total spending
        const totalSpending = recentExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

        // Get recent expense count (last 7 days)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        
        const veryRecentExpenses = await getExpensesByFamily(family.id, userId, {
          startDate: sevenDaysAgo.toISOString(),
          endDate: new Date().toISOString()
        })

        // Check if user is admin
        const userMember = members.find(member => member.user_id === userId)
        const isAdmin = userMember?.role === 'admin'

        enhancedFamilies.push({
          ...family,
          member_count: memberCount,
          total_spending: totalSpending,
          recent_expense_count: veryRecentExpenses.length,
          is_admin: isAdmin
        })
      } catch (error) {
        console.error(`Error enhancing family ${family.id}:`, error)
        // Add family with basic data if enhancement fails
        enhancedFamilies.push({
          ...family,
          member_count: 0,
          total_spending: 0,
          recent_expense_count: 0,
          is_admin: false
        })
      }
    }

    // Sort families by recent activity (most recent first)
    enhancedFamilies.sort((a, b) => {
      if (a.recent_expense_count !== b.recent_expense_count) {
        return b.recent_expense_count - a.recent_expense_count
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

    return NextResponse.json(enhancedFamilies)
  } catch (error) {
    console.error('Error fetching enhanced families:', error)
    return NextResponse.json(
      { error: 'Failed to fetch families' },
      { status: 500 }
    )
  }
}
