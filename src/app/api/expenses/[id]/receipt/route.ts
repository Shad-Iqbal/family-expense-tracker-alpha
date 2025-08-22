import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@/lib/auth'
import { uploadReceipt, deleteReceipt } from '@/lib/database'

interface ReceiptRouteProps {
  params: {
    id: string
  }
}

export async function POST(request: NextRequest, { params }: ReceiptRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' }, 
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, WebP, and PDF files are allowed.' }, 
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5MB.' }, 
        { status: 400 }
      )
    }

    const receiptUrl = await uploadReceipt(file, params.id, userId)
    return NextResponse.json({ receiptUrl })
  } catch (error) {
    console.error('Error uploading receipt:', error)
    return NextResponse.json(
      { error: 'Failed to upload receipt' }, 
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: ReceiptRouteProps) {
  try {
    const { userId } = await getAuth()
    
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await deleteReceipt(params.id, userId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting receipt:', error)
    return NextResponse.json(
      { error: 'Failed to delete receipt' }, 
      { status: 500 }
    )
  }
}
