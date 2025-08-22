import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { getFamiliesByUserId, getExpensesByFamily, getFamilyMembers } from '@/lib/database'

export async function GET(request: NextRequest) {
  try {
    const { userId } = await getAuth()
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')
    const familyId = searchParams.get('familyId')
    const activityType = searchParams.get('type')

    // Get families for the user
    const families = familyId 
      ? await getFamiliesByUserId(userId).then(fams => fams.filter(f => f.id === familyId))
      : await getFamiliesByUserId(userId)

    if (families.length === 0) {
      return NextResponse.json({ activities: [], total: 0 })
    }

    const allActivities = []

    // Get recent expenses (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    for (const family of families) {
      try {
        // Get expenses
        const expenses = await getExpensesByFamily(family.id, userId, {
          startDate: thirtyDaysAgo.toISOString(),
          endDate: new Date().toISOString(),
          limit: 100
        })

        // Convert expenses to activities
        for (const expense of expenses) {
          if (activityType && activityType !== 'expense') continue

          allActivities.push({
            id: `expense-${expense.id}`,
            type: 'expense',
            title: expense.description || expense.category,
            description: `Added ${expense.category} expense`,
            amount: expense.amount,
            currency: family.currency,
            family_name: family.name,
            family_id: family.id,
            created_at: expense.created_at,
            user_name: expense.paid_by,
            metadata: {
              category: expense.category,
              split_type: expense.split_type
            }
          })
        }

        // Get family members for member activities
        const members = await getFamilyMembers(family.id, userId)
        
        // Add family creation activity
        if (!activityType || activityType === 'family_created') {
          allActivities.push({
            id: `family-${family.id}`,
            type: 'family_created',
            title: `Created ${family.name}`,
            description: 'Family group was created',
            family_name: family.name,
            family_id: family.id,
            created_at: family.created_at,
            user_name: 'You',
            metadata: {
              member_count: members.length
            }
          })
        }

        // Add member join activities (mock for now)
        if (!activityType || activityType === 'member_joined') {
          for (const member of members.slice(0, 3)) { // Limit to recent members
            allActivities.push({
              id: `member-${member.id}`,
              type: 'member_joined',
              title: `${member.name} joined ${family.name}`,
              description: 'New member joined the family',
              family_name: family.name,
              family_id: family.id,
              created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(), // Random date in last week
              user_name: member.name,
              metadata: {
                member_role: member.role
              }
            })
          }
        }

      } catch (error) {
        console.error(`Error processing family ${family.id}:`, error)
        // Continue with other families
      }
    }

    // Sort activities by creation date (newest first)
    allActivities.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    // Apply pagination
    const total = allActivities.length
    const paginatedActivities = allActivities.slice(offset, offset + limit)

    return NextResponse.json({
      success: true,
      activities: paginatedActivities,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    })
  } catch (error) {
    console.error('Get activities error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch activities' },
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

    const { type, familyId, title, description, metadata } = await request.json()

    // Create activity record
    const activity = {
      id: `${type}-${Date.now()}`,
      type,
      title,
      description,
      family_id: familyId,
      created_at: new Date().toISOString(),
      user_name: 'You',
      metadata: metadata || {}
    }

    return NextResponse.json({
      success: true,
      activity
    })
  } catch (error) {
    console.error('Create activity error:', error)
    return NextResponse.json(
      { error: 'Failed to create activity' },
      { status: 500 }
    )
  }
}
