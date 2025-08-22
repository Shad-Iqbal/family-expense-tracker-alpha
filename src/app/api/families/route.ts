import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs'
import { createFamily, getFamiliesByUserId } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { name, description, currency, timezone } = body

    // Validate required fields
    if (!name || !currency || !timezone) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const family = await createFamily({
      name,
      description: description || null,
      currency,
      timezone,
    })

    return NextResponse.json(family)
  } catch (error) {
    console.error('Error creating family:', error)
    return NextResponse.json(
      { error: 'Failed to create family' },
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

    const families = await getFamiliesByUserId(userId)
    return NextResponse.json(families)
  } catch (error) {
    console.error('Error fetching families:', error)
    return NextResponse.json(
      { error: 'Failed to fetch families' },
      { status: 500 }
    )
  }
}
