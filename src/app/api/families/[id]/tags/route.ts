import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getExpenseTags, createExpenseTag } from '@/lib/database'

interface TagsRouteProps {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: TagsRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const tags = await getExpenseTags(params.id, userId)
    return NextResponse.json(tags)
  } catch (error) {
    console.error('Error fetching expense tags:', error)
    return NextResponse.json(
      { error: 'Failed to fetch expense tags' }, 
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest, { params }: TagsRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, color } = body

    if (!name || !color) {
      return NextResponse.json(
        { error: 'Name and color are required' }, 
        { status: 400 }
      )
    }

    const tag = await createExpenseTag({
      family_id: params.id,
      name,
      color
    }, userId)

    return NextResponse.json(tag)
  } catch (error) {
    console.error('Error creating expense tag:', error)
    return NextResponse.json(
      { error: 'Failed to create expense tag' }, 
      { status: 500 }
    )
  }
}
