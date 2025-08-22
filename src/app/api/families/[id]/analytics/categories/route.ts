import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getCategoryBreakdown } from '@/lib/database'

interface CategoriesRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: CategoriesRouteProps) {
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

    const breakdown = await getCategoryBreakdown(params.id, userId, {
      startDate,
      endDate
    })

    return NextResponse.json(breakdown)
  } catch (error) {
    console.error('Error fetching category breakdown:', error)
    return NextResponse.json(
      { error: 'Failed to fetch category breakdown' }, 
      { status: 500 }
    )
  }
}
