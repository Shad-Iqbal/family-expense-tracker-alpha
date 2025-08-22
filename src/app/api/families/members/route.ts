import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { addFamilyMember, getFamilyMembers } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { familyId, userId: memberUserId, role, name } = body

    // Validate required fields
    if (!familyId || !memberUserId || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const member = await addFamilyMember({
      family_id: familyId,
      user_id: memberUserId,
      role: role || 'member',
      name,
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error('Error adding family member:', error)
    return NextResponse.json(
      { error: 'Failed to add family member' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const familyId = searchParams.get('familyId')

    if (!familyId) {
      return NextResponse.json(
        { error: 'Family ID is required' },
        { status: 400 }
      )
    }

    const members = await getFamilyMembers(familyId, userId)
    return NextResponse.json(members)
  } catch (error) {
    console.error('Error fetching family members:', error)
    return NextResponse.json(
      { error: 'Failed to fetch family members' },
      { status: 500 }
    )
  }
}
