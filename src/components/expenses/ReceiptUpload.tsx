'use client'

import { useState, useRef } from 'react'

interface ReceiptUploadProps {
  expenseId: string
  currentReceiptUrl?: string | null
  onReceiptUpdate: (url: string | null) => void
}

export function ReceiptUpload({ expenseId, currentReceiptUrl, onReceiptUpdate }: ReceiptUploadProps) {
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
    if (!allowedTypes.includes(file.type)) {
      setError('Invalid file type. Only JPEG, PNG, WebP, and PDF files are allowed.')
      return
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      setError('File too large. Maximum size is 5MB.')
      return
    }

    setIsUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`/api/expenses/${expenseId}/receipt`, {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to upload receipt')
      }

      const { receiptUrl } = await response.json()
      onReceiptUpdate(receiptUrl)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload receipt')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDeleteReceipt = async () => {
    if (!currentReceiptUrl) return

    setIsUploading(true)
    setError(null)

    try {
      const response = await fetch(`/api/expenses/${expenseId}/receipt`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete receipt')
      }

      onReceiptUpdate(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete receipt')
    } finally {
      setIsUploading(false)
    }
  }

  const isImage = currentReceiptUrl?.match(/\.(jpg|jpeg|png|webp)$/i)
  const isPdf = currentReceiptUrl?.match(/\.pdf$/i)

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {currentReceiptUrl ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-900">Receipt</h4>
            <button
              onClick={handleDeleteReceipt}
              disabled={isUploading}
              className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
            >
              {isUploading ? 'Deleting...' : 'Delete'}
            </button>
          </div>
          
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            {isImage ? (
              <img
                src={currentReceiptUrl}
                alt="Receipt"
                className="w-full h-48 object-cover"
              />
            ) : isPdf ? (
              <div className="p-4 bg-gray-50 text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <p className="text-sm text-gray-600">PDF Receipt</p>
                <a
                  href={currentReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block"
                >
                  View PDF
                </a>
              </div>
            ) : (
              <div className="p-4 bg-gray-50 text-center">
                <p className="text-sm text-gray-600">Receipt file</p>
                <a
                  href={currentReceiptUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-600 hover:text-blue-800 mt-2 inline-block"
                >
                  View File
                </a>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Add Receipt</h4>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-sm text-gray-600 mb-2">
              Upload a receipt image or PDF
            </p>
            <p className="text-xs text-gray-500 mb-4">
              JPEG, PNG, WebP, or PDF (max 5MB)
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="btn-primary disabled:opacity-50"
            >
              {isUploading ? 'Uploading...' : 'Choose File'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        </div>
      )}
    </div>
  )
}
