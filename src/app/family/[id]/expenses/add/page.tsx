import { getAuth } from '@/lib/auth'
import { getFamilyById, getFamilyMembers } from '@/lib/database'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ExpenseForm } from '@/components/expenses/ExpenseForm'

interface AddExpensePageProps {
  params: {
    id: string
  }
}

export default async function AddExpensePage({ params }: AddExpensePageProps) {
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
                <Link href={`/family/${params.id}`} className="text-gray-500 hover:text-gray-700 mr-4">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </Link>
                <h1 className="text-xl font-semibold text-gray-900">
                  Add Expense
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
                Add New Expense
              </h2>
              <p className="text-gray-600">
                Track a new expense for your family. You can split it among members in different ways.
              </p>
            </div>

            <ExpenseForm 
              familyId={params.id}
              family={family}
              members={members}
              currentUserId={userId}
            />
          </div>
        </main>
      </div>
    )
  } catch (error) {
    console.error('Error loading family:', error)
    notFound()
  }
}
