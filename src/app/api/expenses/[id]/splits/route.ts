import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getExpenseSplits } from '@/lib/database'

interface SplitsRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: SplitsRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const splits = await getExpenseSplits(params.id, userId)
    return NextResponse.json(splits)
  } catch (error) {
    console.error('Error fetching expense splits:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense splits' }, 
      { status: 500 }
    )
  }
}
