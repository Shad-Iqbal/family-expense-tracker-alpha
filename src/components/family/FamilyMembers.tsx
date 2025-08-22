'use client'

import { useState } from 'react'
import { Database } from '@/lib/supabase'
import { FamilyInviteForm } from './FamilyInviteForm'

type FamilyMember = Database['public']['Tables']['family_members']['Row']

interface FamilyMembersProps {
  familyId: string
  members: FamilyMember[]
  userRole: 'admin' | 'member'
  currentUserId: string
}

export function FamilyMembers({ familyId, members, userRole, currentUserId }: FamilyMembersProps) {
  const [isRemoving, setIsRemoving] = useState<string | null>(null)
  const [showInviteForm, setShowInviteForm] = useState(false)

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!confirm(`Are you sure you want to remove ${memberName} from the family?`)) {
      return
    }

    setIsRemoving(memberId)

    try {
      console.log('Sending DELETE request for member:', memberId)
      
      const response = await fetch(`/api/families/${familyId}/members/${memberId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      console.log('Response status:', response.status)
      console.log('Response headers:', response.headers)

      if (!response.ok) {
        // Try to get error details from response
        let errorMessage = 'Failed to remove member'
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorMessage
        } catch (parseError) {
          console.error('Failed to parse error response:', parseError)
          // If we can't parse JSON, get the text content
          const textContent = await response.text()
          console.error('Response text:', textContent)
          errorMessage = `Server error: ${response.status} ${response.statusText}`
        }
        throw new Error(errorMessage)
      }

      console.log('Member removed successfully')
      // Refresh the page to update the member list
      window.location.reload()
    } catch (error) {
      console.error('Error removing member:', error)
      alert(error instanceof Error ? error.message : 'Failed to remove member. Please try again.')
    } finally {
      setIsRemoving(null)
    }
  }

  const getRoleBadge = (role: string) => {
    return role === 'admin' ? (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
        Admin
      </span>
    ) : (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        Member
      </span>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          Family Members ({members.length})
        </h3>
        {userRole === 'admin' && (
          <button 
            onClick={() => setShowInviteForm(!showInviteForm)}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {showInviteForm ? 'Cancel' : 'Invite Member'}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {members.map((member) => (
          <div
            key={member.id}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-primary-700">
                  {member.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  {member.name}
                  {member.user_id === currentUserId && (
                    <span className="ml-2 text-xs text-gray-500">(You)</span>
                  )}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  {getRoleBadge(member.role)}
                  <span className="text-xs text-gray-500">
                    Joined {new Date(member.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            {userRole === 'admin' && member.user_id !== currentUserId && (
              <button
                onClick={() => handleRemoveMember(member.id, member.name)}
                disabled={isRemoving === member.id}
                className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
              >
                {isRemoving === member.id ? 'Removing...' : 'Remove'}
              </button>
            )}
          </div>
        ))}
      </div>

      {members.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No members found</p>
        </div>
      )}

      {/* Invite Form */}
      {showInviteForm && userRole === 'admin' && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-4">Invite New Member</h4>
          <FamilyInviteForm familyId={familyId} />
        </div>
      )}
    </div>
  )
}
