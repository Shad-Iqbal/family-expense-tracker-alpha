import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getMemberSpending } from '@/lib/database'

interface MembersRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: MembersRouteProps) {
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

    const memberSpending = await getMemberSpending(params.id, userId, {
      startDate,
      endDate
    })

    return NextResponse.json(memberSpending)
  } catch (error) {
    console.error('Error fetching member spending:', error)
    return NextResponse.json(
      { error: 'Failed to fetch member spending' }, 
      { status: 500 }
    )
  }
}
