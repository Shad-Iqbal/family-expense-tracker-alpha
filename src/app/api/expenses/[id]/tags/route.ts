import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { updateExpenseTags } from '@/lib/database'

interface TagsRouteProps {
  params: {
    id: string
  }
}

export async function PUT(request: NextRequest, { params }: TagsRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { tagIds } = body

    if (!Array.isArray(tagIds)) {
      return NextResponse.json(
        { error: 'tagIds must be an array' }, 
        { status: 400 }
      )
    }

    await updateExpenseTags(params.id, tagIds, userId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error updating expense tags:', error)
    return NextResponse.json(
      { error: 'Failed to update expense tags' }, 
      { status: 500 }
    )
  }
}
