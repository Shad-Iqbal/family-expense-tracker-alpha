import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { updateFamily, deleteFamily } from '@/lib/database'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, description, currency } = body

    // Validate required fields
    if (!name || !currency) {
      return NextResponse.json(
        { error: 'Name and currency are required' },
        { status: 400 }
      )
    }

    // Update family
    const updatedFamily = await updateFamily(params.id, {
      name,
      description,
      currency
    }, userId)

    return NextResponse.json(updatedFamily)
  } catch (error) {
    console.error('Error updating family:', error)
    return NextResponse.json(
      { error: 'Failed to update family' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Delete the family and all related data
    const result = await deleteFamily(params.id, userId)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Error deleting family:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete family' },
      { status: 500 }
    )
  }
}
