import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase-client'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { email = 'invitation@family.com' } = body // Default email for invitation codes

    const supabase = await createServerSupabaseClient()

    // Check if user is admin of this family
    const { data: adminCheck, error: adminError } = await supabase
      .from('family_members')
      .select('id')
      .eq('family_id', params.id)
      .eq('user_id', userId)
      .eq('role', 'admin')
      .single()

    if (adminError || !adminCheck) {
      return NextResponse.json({ error: 'Access denied: Only admins can invite members' }, { status: 403 })
    }

    // Note: We're not checking for existing members by email since we're using a default email
    // The actual user validation will happen when they try to join with the code

    // Create invitation using the database function
    const { data: invitationData, error: invitationError } = await supabase
      .rpc('create_family_invitation', {
        p_family_id: params.id,
        p_email: email,
        p_invited_by: userId
      })

    if (invitationError) {
      console.error('Error creating invitation:', invitationError)
      return NextResponse.json({ error: 'Failed to create invitation' }, { status: 500 })
    }

    console.log('Invitation data:', invitationData) // Debug log

    // The function returns an array with one object, so we need to access the first element
    const invitation = Array.isArray(invitationData) ? invitationData[0] : invitationData
    const { invite_code, expires_at } = invitation || {}

    if (!invite_code || !expires_at) {
      console.error('Invalid invitation data:', invitation)
      return NextResponse.json({ error: 'Failed to generate invitation code' }, { status: 500 })
    }

    // Get family name for the invitation
    const { data: family } = await supabase
      .from('families')
      .select('name')
      .eq('id', params.id)
      .single()

    // TODO: In a production app, you would send an actual email here
    // For now, we'll just return the invitation details
    const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/family/join?code=${invite_code}`

    return NextResponse.json({
      success: true,
      message: 'Invitation created successfully',
      inviteCode: invite_code,
      email,
      familyName: family?.name,
      invitationUrl,
      expiresAt: expires_at,
      note: 'In a production app, an email would be sent to the recipient with this invitation link.'
    })
  } catch (error) {
    console.error('Error sending invitation:', error)
    return NextResponse.json(
      { error: 'Failed to send invitation' },
      { status: 500 }
    )
  }
}
