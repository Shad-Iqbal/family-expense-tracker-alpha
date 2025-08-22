import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get user notification preferences
    const { data: preferences, error } = await supabase
      .from('user_notifications')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error
    }

    // Return default preferences if none exist
    const defaultPreferences = {
      email_notifications: true,
      push_notifications: true,
      expense_added: true,
      expense_updated: true,
      family_invite: true,
      balance_reminder: true,
      weekly_summary: true,
      monthly_report: true
    }

    return NextResponse.json({
      success: true,
      preferences: preferences || defaultPreferences
    })
  } catch (error) {
    console.error('Get notifications error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notification preferences' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const preferences = await request.json()

    // Validate preferences
    const validPreferences = {
      email_notifications: Boolean(preferences.email_notifications),
      push_notifications: Boolean(preferences.push_notifications),
      expense_added: Boolean(preferences.expense_added),
      expense_updated: Boolean(preferences.expense_updated),
      family_invite: Boolean(preferences.family_invite),
      balance_reminder: Boolean(preferences.balance_reminder),
      weekly_summary: Boolean(preferences.weekly_summary),
      monthly_report: Boolean(preferences.monthly_report)
    }

    // Upsert notification preferences
    const { data, error } = await supabase
      .from('user_notifications')
      .upsert({
        user_id: userId,
        ...validPreferences,
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      preferences: data
    })
  } catch (error) {
    console.error('Update notifications error:', error)
    return NextResponse.json(
      { error: 'Failed to update notification preferences' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { type, familyId, message } = await request.json()

    // Create notification record
    const { data, error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        type,
        family_id: familyId,
        message,
        read: false,
        created_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      notification: data
    })
  } catch (error) {
    console.error('Create notification error:', error)
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    )
  }
}
