import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { getFamilyMembers, getExpenseStats } from '@/lib/database'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const familyId = params.id

    // Get family members and expense stats
    const [members, expenseStats] = await Promise.all([
      getFamilyMembers(familyId, userId),
      getExpenseStats(familyId, userId)
    ])

    // Calculate current month expenses
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
    
    const monthlyStats = await getExpenseStats(familyId, userId, startOfMonth, endOfMonth)

    const stats = {
      totalExpenses: expenseStats.count,
      totalAmount: expenseStats.total,
      memberCount: members.length,
      recentExpenses: monthlyStats.count
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching family stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch family stats' },
      { status: 500 }
    )
  }
}
