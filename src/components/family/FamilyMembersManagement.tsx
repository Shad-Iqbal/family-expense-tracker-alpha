'use client'

import { useState } from 'react'
import { Users, Crown, User, Trash2, AlertCircle } from 'lucide-react'

interface FamilyMember {
  id: string
  name: string
  email: string
  role: string
  user_id: string
  created_at: string
}

interface FamilyMembersManagementProps {
  familyId: string
  members: FamilyMember[]
  isAdmin: boolean
}

export function FamilyMembersManagement({ familyId, members, isAdmin }: FamilyMembersManagementProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRemoveMember = async (memberId: string, memberName: string) => {
    if (!isAdmin) {
      setError('Only family admins can remove members')
      return
    }

    if (!confirm(`Are you sure you want to remove ${memberName} from the family?`)) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/families/${familyId}/members/${memberId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        // Refresh the page to update the member list
        window.location.reload()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to remove member')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin':
        return <Crown className="w-4 h-4 text-yellow-600" />
      default:
        return <User className="w-4 h-4 text-gray-600" />
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin':
        return 'Admin'
      case 'member':
        return 'Member'
      default:
        return role.charAt(0).toUpperCase() + role.slice(1)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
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

      {members.length === 0 ? (
        <div className="text-center py-8">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No members found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-blue-600">
                    {member.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-medium text-gray-900">{member.name}</h4>
                    {getRoleIcon(member.role)}
                    <span className="text-xs text-gray-500 bg-gray-200 px-2 py-1 rounded">
                      {getRoleLabel(member.role)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{member.email}</p>
                  <p className="text-xs text-gray-400">Joined {formatDate(member.created_at)}</p>
                </div>
              </div>
              
              {isAdmin && member.role !== 'admin' && (
                <button
                  onClick={() => handleRemoveMember(member.id, member.name)}
                  disabled={loading}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  title="Remove member"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="text-xs text-gray-500 pt-2">
        <p>• Admins can manage family settings and remove members</p>
        <p>• Members can view and add expenses</p>
        <p>• Only admins can remove other members</p>
      </div>
    </div>
  )
}
