import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getSpendingOverview } from '@/lib/database'

interface OverviewRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: OverviewRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')

    if (!startDate || !endDate) {
      return NextResponse.json(
        { error: 'Start date and end date are required' }, 
        { status: 400 }
      )
    }

    const overview = await getSpendingOverview(params.id, userId, {
      startDate,
      endDate
    })

    return NextResponse.json(overview)
  } catch (error) {
    console.error('Error fetching spending overview:', error)
    return NextResponse.json(
      { error: 'Failed to fetch spending overview' }, 
      { status: 500 }
    )
  }
}
