import { getAuth } from '@/lib/auth'
import { getFamilyById, getFamilyMembers } from '@/lib/database'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { FamilyHeader } from '@/components/family/FamilyHeader'
import { FamilyMembers } from '@/components/family/FamilyMembers'
import { FamilyStats } from '@/components/family/FamilyStats'
import { BudgetOverview } from '@/components/budget/BudgetOverview'

interface FamilyPageProps {
  params: {
    id: string
  }
}

export default async function FamilyPage({ params }: FamilyPageProps) {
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
                  {family.name}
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
                  href={`/family/${params.id}/recurring-expenses/add`}
                  className="btn-secondary"
                >
                  Add Recurring
                </Link>
                <Link
                  href={`/family/${params.id}/analytics`}
                  className="btn-secondary"
                >
                  Analytics
                </Link>
                <Link
                  href={`/family/${params.id}/expenses`}
                  className="btn-secondary"
                >
                  View Expenses
                </Link>
                <Link
                  href="/dashboard/budgets"
                  className="btn-secondary"
                >
                  Budgets
                </Link>
                {userMember.role === 'admin' && (
                  <Link
                    href={`/family/${params.id}/settings`}
                    className="btn-secondary"
                  >
                    Settings
                  </Link>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Family Info */}
            <div className="lg:col-span-2">
              <FamilyHeader family={family} userRole={userMember.role} />
              <FamilyStats familyId={params.id} />
              
              {/* Budget Overview */}
              <div className="mt-6">
                <BudgetOverview 
                  familyId={params.id} 
                  isAdmin={userMember.role === 'admin'} 
                />
              </div>
            </div>

            {/* Members Sidebar */}
            <div className="lg:col-span-1">
              <FamilyMembers 
                familyId={params.id} 
                members={members}
                userRole={userMember.role}
                currentUserId={userId}
              />
            </div>
          </div>
        </main>
      </div>
    )
  } catch (error) {
    console.error('Error loading family:', error)
    notFound()
  }
}
