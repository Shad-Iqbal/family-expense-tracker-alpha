import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { removeFamilyMember } from '@/lib/database'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; memberId: string } }
) {
  try {
    console.log('DELETE request received for family:', params.id, 'member:', params.memberId)
    
    const { userId } = await auth()
    
    if (!userId) {
      console.error('No user ID found in auth')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('User authenticated:', userId)

    const familyId = params.id
    const memberId = params.memberId
    console.log('Attempting to remove member:', memberId, 'from family:', familyId)

    await removeFamilyMember(memberId, userId)

    console.log('Member removed successfully')
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing family member:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to remove family member'
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    )
  }
}
