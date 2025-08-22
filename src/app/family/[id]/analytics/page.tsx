import { getAuth } from '@/lib/auth'
import { getFamilyById, getFamilyMembers } from '@/lib/database'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { EnhancedSpendingOverview } from '@/components/analytics/EnhancedSpendingOverview'
import { CategoryBreakdown } from '@/components/analytics/CategoryBreakdown'
import { EnhancedSpendingTrends } from '@/components/analytics/EnhancedSpendingTrends'
import { EnhancedMemberSpending } from '@/components/analytics/EnhancedMemberSpending'
import { RecurringExpensesOverview } from '@/components/analytics/RecurringExpensesOverview'

interface AnalyticsPageProps {
  params: {
    id: string
  }
  searchParams: {
    period?: string
    startDate?: string
    endDate?: string
  }
}

export default async function AnalyticsPage({ params, searchParams }: AnalyticsPageProps) {
  const { userId } = await getAuth()

  try {
    const [family, members] = await Promise.all([
      getFamilyById(params.id, userId),
      getFamilyMembers(params.id, userId)
    ])

    if (!family) {
      notFound()
    }

    // Check if user is a member of this family
    const userMember = members.find(member => member.user_id === userId)
    if (!userMember) {
      notFound()
    }

    // Parse date range
    const period = searchParams.period || 'month'
    const endDate = searchParams.endDate ? new Date(searchParams.endDate) : new Date()
    const startDate = searchParams.startDate ? new Date(searchParams.startDate) : (() => {
      const date = new Date()
      switch (period) {
        case 'week':
          date.setDate(date.getDate() - 7)
          break
        case 'month':
          date.setMonth(date.getMonth() - 1)
          break
        case 'quarter':
          date.setMonth(date.getMonth() - 3)
          break
        case 'year':
          date.setFullYear(date.getFullYear() - 1)
          break
        default:
          date.setMonth(date.getMonth() - 1)
      }
      return date
    })()

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <Link href={`/family/${params.id}`} className="text-gray-500 hover:text-gray-700 mr-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </Link>
                <h1 className="text-xl font-semibold text-gray-900">
                  Spending Analytics
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  href={`/family/${params.id}/expenses/add`}
                  className="btn-primary"
                >
                  Add Expense
                </Link>
                <Link
                  href={`/family/${params.id}`}
                  className="btn-secondary"
                >
                  Back to Family
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          {/* Period Selector */}
          <div className="mb-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">
                  Date Range
                </h2>
                <div className="flex items-center space-x-2">
                  {['week', 'month', 'quarter', 'year'].map((p) => (
                    <Link
                      key={p}
                      href={`/family/${params.id}/analytics?period=${p}`}
                      className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                        period === p
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Analytics Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Spending Overview */}
            <div className="lg:col-span-2">
              <EnhancedSpendingOverview 
                familyId={params.id}
                startDate={startDate.toISOString()}
                endDate={endDate.toISOString()}
                currency={family.currency}
              />
            </div>

            {/* Category Breakdown */}
            <div>
              <CategoryBreakdown 
                familyId={params.id}
                startDate={startDate.toISOString()}
                endDate={endDate.toISOString()}
                currency={family.currency}
              />
            </div>

            {/* Spending Trends */}
            <div>
              <EnhancedSpendingTrends 
                familyId={params.id}
                startDate={startDate.toISOString()}
                endDate={endDate.toISOString()}
                currency={family.currency}
              />
            </div>

            {/* Member Spending */}
            <div className="lg:col-span-2">
              <EnhancedMemberSpending 
                familyId={params.id}
                startDate={startDate.toISOString()}
                endDate={endDate.toISOString()}
                currency={family.currency}
                members={members}
              />
            </div>

            {/* Recurring Expenses Overview */}
            <div className="lg:col-span-2">
              <RecurringExpensesOverview 
                familyId={params.id}
                currency={family.currency}
              />
            </div>
          </div>
        </main>
      </div>
    )
  } catch (error) {
    console.error('Error loading analytics:', error)
    notFound()
  }
}
