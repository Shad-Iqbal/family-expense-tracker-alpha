import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase-client'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { inviteCode, userName } = body

    if (!inviteCode || !userName) {
      return NextResponse.json({ error: 'Invite code and user name are required' }, { status: 400 })
    }

    const supabase = await createServerSupabaseClient()

    console.log('Attempting to accept invitation:', { inviteCode, userId, userName })

    // First, let's check if the invitation exists and is valid
    const { data: invitationCheck, error: checkError } = await supabase
      .from('family_invitations')
      .select('*')
      .eq('invite_code', inviteCode)
      .single()

    if (checkError || !invitationCheck) {
      console.error('Invitation not found:', checkError)
      return NextResponse.json({ error: 'Invalid invitation code' }, { status: 404 })
    }

    console.log('Found invitation:', invitationCheck)

    // Check if invitation is expired
    if (invitationCheck.status === 'expired' || new Date(invitationCheck.expires_at) < new Date()) {
      console.error('Invitation expired:', invitationCheck)
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 400 })
    }

    // Check if invitation is already accepted
    if (invitationCheck.status === 'accepted') {
      console.error('Invitation already accepted:', invitationCheck)
      return NextResponse.json({ error: 'Invitation has already been accepted' }, { status: 400 })
    }

    // Check if user is already a member of this family
    const { data: existingMember } = await supabase
      .from('family_members')
      .select('id')
      .eq('family_id', invitationCheck.family_id)
      .eq('user_id', userId)
      .single()

    if (existingMember) {
      console.error('User already a member:', existingMember)
      return NextResponse.json({ error: 'You are already a member of this family' }, { status: 400 })
    }

    // Get family details
    const { data: family, error: familyError } = await supabase
      .from('families')
      .select('name')
      .eq('id', invitationCheck.family_id)
      .single()

    if (familyError || !family) {
      console.error('Family not found:', familyError)
      return NextResponse.json({ error: 'Family not found' }, { status: 404 })
    }

    // Add user to family
    const { error: addMemberError } = await supabase
      .from('family_members')
      .insert({
        family_id: invitationCheck.family_id,
        user_id: userId,
        name: userName,
        role: 'member',
        created_at: new Date().toISOString()
      })

    if (addMemberError) {
      console.error('Error adding member:', addMemberError)
      return NextResponse.json({ error: `Failed to add member: ${addMemberError.message}` }, { status: 500 })
    }

    // Mark invitation as accepted
    const { error: updateInvitationError } = await supabase
      .from('family_invitations')
      .update({
        status: 'accepted',
        accepted_at: new Date().toISOString(),
        accepted_by: userId
      })
      .eq('invite_code', inviteCode)

    if (updateInvitationError) {
      console.error('Error updating invitation:', updateInvitationError)
      // Don't fail the whole operation if this fails
      console.warn('Failed to mark invitation as accepted, but user was added to family')
    }

    console.log('Successfully joined family:', { familyId: invitationCheck.family_id, familyName: family.name })

    return NextResponse.json({
      success: true,
      message: `Successfully joined ${family.name}!`,
      familyId: invitationCheck.family_id,
      familyName: family.name
    })
  } catch (error) {
    console.error('Error accepting invitation:', error)
    return NextResponse.json(
      { error: 'Failed to accept invitation' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const inviteCode = searchParams.get('code')

    if (!inviteCode) {
      return NextResponse.json({ error: 'Invite code is required' }, { status: 400 })
    }

    const supabase = await createServerSupabaseClient()

    // Get invitation details
    const { data: invitation, error } = await supabase
      .from('family_invitations')
      .select(`
        *,
        families!inner(name, description)
      `)
      .eq('invite_code', inviteCode)
      .single()

    if (error || !invitation) {
      return NextResponse.json({ error: 'Invalid invitation code' }, { status: 404 })
    }

    // Check if invitation is expired
    if (invitation.status === 'expired' || new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invitation has expired' }, { status: 400 })
    }

    // Check if invitation is already accepted
    if (invitation.status === 'accepted') {
      return NextResponse.json({ error: 'Invitation has already been accepted' }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      invitation: {
        code: invitation.invite_code,
        email: invitation.email,
        familyName: invitation.families.name,
        familyDescription: invitation.families.description,
        expiresAt: invitation.expires_at,
        invitedBy: invitation.invited_by
      }
    })
  } catch (error) {
    console.error('Error getting invitation:', error)
    return NextResponse.json(
      { error: 'Failed to get invitation details' },
      { status: 500 }
    )
  }
}
