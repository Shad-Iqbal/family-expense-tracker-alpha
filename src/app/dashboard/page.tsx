import { getAuth } from '@/lib/auth'
import { UserButton } from '@clerk/nextjs'
import Link from 'next/link'
import { DashboardStats } from '@/components/dashboard/DashboardStats'
import { FamiliesList } from '@/components/dashboard/FamiliesList'
import { RecentActivities } from '@/components/dashboard/RecentActivities'
import { QuickActions } from '@/components/dashboard/QuickActions'
import { getFamiliesByUserId } from '@/lib/database'

export default async function DashboardPage() {
  const { userId } = await getAuth()
  
  // Get user's families to determine if they have any
  let hasFamilies = false
  try {
    const families = await getFamiliesByUserId(userId)
    hasFamilies = families.length > 0
  } catch (error) {
    console.error('Error fetching families:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">
                Family Expense Tracker
              </h1>
              <nav className="hidden md:flex space-x-6">
                <Link href="/dashboard" className="text-blue-600 font-medium">
                  Dashboard
                </Link>
                <Link href="/dashboard/families" className="text-gray-600 hover:text-gray-900">
                  Families
                </Link>
                <Link href="/dashboard/analytics" className="text-gray-600 hover:text-gray-900">
                  Analytics
                </Link>
                <Link href="/dashboard/settings" className="text-gray-600 hover:text-gray-900">
                  Settings
                </Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <UserButton afterSignOutUrl="/" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back!
          </h2>
          <p className="text-gray-600">
            Here's what's happening with your family expenses
          </p>
        </div>

        {/* Quick Links - Moved to top */}
        <div className="mb-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Links</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Link
                href="/dashboard/analytics"
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900">Analytics</span>
                <span className="text-xs text-gray-500">Detailed insights</span>
              </Link>
              
              <Link
                href="/dashboard/export"
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900">Export Data</span>
                <span className="text-xs text-gray-500">CSV, PDF</span>
              </Link>
              
              <Link
                href="/dashboard/notifications"
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900">Notifications</span>
                <span className="text-xs text-gray-500">Settings</span>
              </Link>
              
              <Link
                href="/dashboard/help"
                className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <span className="text-sm font-medium text-gray-900">Help & Support</span>
                <span className="text-xs text-gray-500">FAQ, Contact</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Dashboard Stats */}
        <div className="mb-8">
          <DashboardStats userId={userId} />
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Families and Quick Actions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Families List */}
            <FamiliesList userId={userId} />
            
            {/* Quick Actions */}
            <QuickActions hasFamilies={hasFamilies} />
          </div>

          {/* Right Column - Recent Activities */}
          <div className="space-y-8">
            <RecentActivities userId={userId} />

            {/* Tips Section */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
              <h3 className="text-lg font-medium text-blue-900 mb-3">💡 Pro Tips</h3>
              <div className="space-y-3 text-sm text-blue-800">
                <div className="flex items-start space-x-2">
                  <span className="text-blue-600">•</span>
                  <span>Use tags to categorize expenses for better tracking</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-600">•</span>
                  <span>Set up recurring expenses to automate regular payments</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-600">•</span>
                  <span>Upload receipts to keep digital records of all expenses</span>
                </div>
                <div className="flex items-start space-x-2">
                  <span className="text-blue-600">•</span>
                  <span>Check analytics regularly to identify spending patterns</span>
                </div>
              </div>
            </div>
          </div>
        </div>


      </main>
    </div>
  )
}
