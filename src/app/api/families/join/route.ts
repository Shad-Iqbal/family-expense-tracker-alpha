import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { getFamilyById, addFamilyMember } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { familyId, name } = body

    // Validate required fields
    if (!familyId || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if family exists
    const family = await getFamilyById(familyId, userId)
    if (!family) {
      return NextResponse.json(
        { error: 'Invalid invitation code' },
        { status: 404 }
      )
    }

    // Add user as family member
    const member = await addFamilyMember({
      family_id: familyId,
      user_id: userId,
      role: 'member',
      name,
    })

    return NextResponse.json({ family_id: familyId, member })
  } catch (error) {
    console.error('Error joining family:', error)
    return NextResponse.json(
      { error: 'Failed to join family' },
      { status: 500 }
    )
  }
}
