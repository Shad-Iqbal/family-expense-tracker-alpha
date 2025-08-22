import { getAuth } from '@/lib/auth'
import { getFamilyById, getFamilyMembers } from '@/lib/database'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { FamilySettingsForm } from '@/components/family/FamilySettingsForm'
import { FamilyMembersManagement } from '@/components/family/FamilyMembersManagement'
import { FamilyInviteForm } from '@/components/family/FamilyInviteForm'
import { DeleteFamilyButton } from '@/components/family/DeleteFamilyButton'

interface FamilySettingsPageProps {
  params: {
    id: string
  }
}

export default async function FamilySettingsPage({ params }: FamilySettingsPageProps) {
  const { userId } = await getAuth()
  
  let family
  let members
  let isAdmin = false

  try {
    family = await getFamilyById(params.id, userId)
    members = await getFamilyMembers(params.id, userId)
    
    // Check if user is admin
    const userMember = members.find(member => member.user_id === userId)
    isAdmin = userMember?.role === 'admin'
  } catch (error) {
    console.error('Error fetching family data:', error)
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link
                href={`/family/${params.id}`}
                className="text-gray-600 hover:text-gray-900"
              >
                ← Back to Family
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                {family.name} - Settings
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Settings */}
          <div className="lg:col-span-2 space-y-8">
            {/* Family Settings */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-6">Family Settings</h2>
              <FamilySettingsForm 
                family={family} 
                isAdmin={isAdmin}
              />
            </div>

            {/* Danger Zone */}
            {isAdmin && (
              <div className="bg-white rounded-lg shadow-sm border border-red-200 p-6">
                <h2 className="text-lg font-medium text-red-900 mb-4">Danger Zone</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div>
                      <h3 className="text-sm font-medium text-red-900">Delete Family</h3>
                      <p className="text-sm text-red-700 mt-1">
                        Permanently delete this family and all its data. This action cannot be undone.
                      </p>
                    </div>
                    <DeleteFamilyButton familyId={params.id} familyName={family.name} />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Members & Invites */}
          <div className="space-y-8">
            {/* Family Members */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-6">Family Members</h2>
              <FamilyMembersManagement 
                familyId={params.id}
                members={members}
                isAdmin={isAdmin}
              />
            </div>

            {/* Invite New Member */}
            {isAdmin && (
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-6">Invite New Member</h2>
                <FamilyInviteForm familyId={params.id} />
              </div>
            )}

            {/* Family Info */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Family Information</h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Family Name</label>
                  <p className="text-sm text-gray-900 mt-1">{family.name}</p>
                </div>
                {family.description && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Description</label>
                    <p className="text-sm text-gray-900 mt-1">{family.description}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium text-gray-700">Currency</label>
                  <p className="text-sm text-gray-900 mt-1">{family.currency}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Created</label>
                  <p className="text-sm text-gray-900 mt-1">
                    {new Date(family.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Members</label>
                  <p className="text-sm text-gray-900 mt-1">{members.length} member(s)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
