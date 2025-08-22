import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamilyBalanceSummary, getMemberBalance } from '@/lib/database'

interface BalanceRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: BalanceRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const memberOnly = searchParams.get('member') === 'true'

    if (memberOnly) {
      // Get balance for current user only
      const balance = await getMemberBalance(params.id, userId)
      return NextResponse.json(balance)
    } else {
      // Get balance summary for all family members
      const summary = await getFamilyBalanceSummary(params.id, userId)
      return NextResponse.json(summary)
    }
  } catch (error) {
    console.error('Error fetching family balance:', error)
    return NextResponse.json(
      { error: 'Failed to fetch family balance' }, 
      { status: 500 }
    )
  }
}
