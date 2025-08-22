'use client'

import { useState } from 'react'
import { Database } from '@/lib/supabase'

type Family = Database['public']['Tables']['families']['Row']

interface FamilyHeaderProps {
  family: Family
  userRole: 'admin' | 'member'
}

export function FamilyHeader({ family, userRole }: FamilyHeaderProps) {
  const [showInviteCode, setShowInviteCode] = useState(false)
  const [copied, setCopied] = useState(false)

  const copyInviteCode = async () => {
    try {
      await navigator.clipboard.writeText(family.id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy invite code:', err)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {family.name}
          </h2>
          {family.description && (
            <p className="text-gray-600 mb-4">
              {family.description}
            </p>
          )}
          <div className="flex items-center space-x-6 text-sm text-gray-500">
            <div className="flex items-center">
              <span className="font-medium">Currency:</span>
              <span className="ml-1">{family.currency}</span>
            </div>
            <div className="flex items-center">
              <span className="font-medium">Timezone:</span>
              <span className="ml-1">{family.timezone}</span>
            </div>
            <div className="flex items-center">
              <span className="font-medium">Created:</span>
              <span className="ml-1">
                {new Date(family.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {userRole === 'admin' && (
          <div className="ml-6">
            <button
              onClick={() => setShowInviteCode(!showInviteCode)}
              className="btn-secondary text-sm"
            >
              {showInviteCode ? 'Hide' : 'Show'} Invite Code
            </button>
          </div>
        )}
      </div>

      {showInviteCode && userRole === 'admin' && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">
                Invitation Code
              </p>
              <p className="text-sm text-gray-600">
                Share this code with family members to invite them
              </p>
            </div>
            <button
              onClick={copyInviteCode}
              className="btn-primary text-sm"
            >
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
          </div>
          <div className="mt-3 p-3 bg-white border border-gray-200 rounded font-mono text-sm">
            {family.id}
          </div>
        </div>
      )}
    </div>
  )
}
