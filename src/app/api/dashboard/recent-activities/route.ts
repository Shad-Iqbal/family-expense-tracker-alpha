import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamiliesByUserId, getExpensesByFamily } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all families for the user
    const families = await getFamiliesByUserId(userId)
    const activities: any[] = []

    // Get recent expenses from all families
    for (const family of families) {
      // Get recent expenses (last 7 days)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      
      const recentExpenses = await getExpensesByFamily(family.id, userId, {
        startDate: sevenDaysAgo.toISOString(),
        endDate: new Date().toISOString(),
        limit: 10
      })

      // Convert expenses to activities
      for (const expense of recentExpenses) {
        activities.push({
          id: expense.id,
          type: 'expense',
          title: expense.description || expense.category,
          description: `Added ${expense.category} expense`,
          amount: expense.amount,
          currency: family.currency,
          family_name: family.name,
          family_id: family.id,
          created_at: expense.created_at,
          user_name: expense.paid_by
        })
      }

      // Add family creation activity (mock for now)
      activities.push({
        id: `family-${family.id}`,
        type: 'family_created',
        title: `Created ${family.name}`,
        description: 'Family group was created',
        family_name: family.name,
        family_id: family.id,
        created_at: family.created_at,
        user_name: 'You'
      })
    }

    // Sort activities by creation date (newest first)
    activities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    // Return only the most recent activities
    return NextResponse.json(activities.slice(0, 20))
  } catch (error) {
    console.error('Error fetching recent activities:', error)
    return NextResponse.json(
      { error: 'Failed to fetch recent activities' },
      { status: 500 }
    )
  }
}
