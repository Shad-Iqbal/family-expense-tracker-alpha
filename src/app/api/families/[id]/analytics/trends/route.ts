import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getSpendingTrends } from '@/lib/database'

interface TrendsRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: TrendsRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const groupBy = searchParams.get('groupBy') || 'day'

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' }, 
        { status: 400 }
      )
    }

    const trends = await getSpendingTrends(params.id, userId, {
      startDate,
      endDate,
      groupBy: groupBy as 'day' | 'week' | 'month'
    })

    return NextResponse.json(trends)
  } catch (error) {
    console.error('Error fetching spending trends:', error)
    return NextResponse.json(
      { error: 'Failed to fetch spending trends' }, 
      { status: 500 }
    )
  }
}
