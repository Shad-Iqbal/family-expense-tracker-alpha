'use client'

import { useState } from 'react'
import { Mail, Send, AlertCircle, CheckCircle } from 'lucide-react'

interface FamilyInviteFormProps {
  familyId: string
}

export function FamilyInviteForm({ familyId }: FamilyInviteFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [invitationDetails, setInvitationDetails] = useState<{
    inviteCode: string
    invitationUrl: string
    expiresAt: string
    familyName: string
  } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(`/api/families/${familyId}/invite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      })

      const data = await response.json()
      
      if (response.ok) {
        setSuccess(true)
        setInvitationDetails({
          inviteCode: data.inviteCode,
          invitationUrl: data.invitationUrl,
          expiresAt: data.expiresAt,
          familyName: data.familyName
        })
      } else {
        throw new Error(data.error || 'Failed to send invitation')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      )}

      {success && invitationDetails && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-green-400 mr-2 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-green-700 mb-2">
                Invitation created successfully!
              </p>
              <div className="bg-white rounded border border-green-200 p-3 mb-3">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Invite Code:</span>
                    <span className="font-mono font-medium text-gray-900">{invitationDetails.inviteCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expires:</span>
                    <span className="text-gray-900">
                      {new Date(invitationDetails.expiresAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Family:</span>
                    <span className="text-gray-900">{invitationDetails.familyName}</span>
                  </div>
                </div>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded p-3">
                <p className="text-xs text-blue-700 mb-2">
                  <strong>Share this link with the person you want to invite:</strong>
                </p>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={invitationDetails.invitationUrl}
                    readOnly
                    className="flex-1 text-xs bg-white border border-blue-200 rounded px-2 py-1 font-mono"
                  />
                  <button
                    onClick={() => navigator.clipboard.writeText(invitationDetails.invitationUrl)}
                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4 mr-2" />
          {loading ? 'Generating...' : 'Generate Invitation Code'}
        </button>
      </form>

      <div className="text-xs text-gray-500 pt-2">
        <p>• Share the generated invitation link with anyone you want to invite</p>
        <p>• They'll need to create an account if they don't have one</p>
        <p>• The invitation code expires in 7 days</p>
      </div>
    </div>
  )
}
