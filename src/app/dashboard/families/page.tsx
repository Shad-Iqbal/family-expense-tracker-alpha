import { getAuth } from '@/lib/auth'
import { UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import { FamiliesList } from '@/components/dashboard/FamiliesList'
import { DashboardStats } from '@/components/dashboard/DashboardStats'

export default async function DashboardFamiliesPage() {
  const { userId } = await getAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900">
                ← Back to Dashboard
              </Link>
              <h1 className="text-xl font-semibold text-gray-900">
                All Families
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Your Families
          </h2>
          <p className="text-gray-600">
            Manage all your family groups and their expenses
          </p>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <DashboardStats userId={userId} />
        </div>

        {/* Families List */}
        <FamiliesList userId={userId} />
      </main>
    </div>
  )
}
