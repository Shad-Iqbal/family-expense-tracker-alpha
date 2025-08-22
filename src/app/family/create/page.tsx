import { getAuth } from '@/lib/auth'
import { createFamily, addFamilyMember } from '@/lib/database'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { FamilyCreateForm } from '@/components/family/FamilyCreateForm'

export default async function CreateFamilyPage() {
  const { userId } = await getAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/dashboard" className="text-gray-500 hover:text-gray-700 mr-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                Create New Family
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Start Your Family Group
            </h2>
            <p className="text-gray-600">
              Create a new family group to start tracking expenses together. You'll be the admin and can invite other members.
            </p>
          </div>

          <FamilyCreateForm userId={userId} />
        </div>
      </main>
    </div>
  )
}
