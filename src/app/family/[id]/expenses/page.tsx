import { getAuth } from '@/lib/auth'
import { getFamilyById, getFamilyMembers, getExpensesByFamily, getExpenseSplits } from '@/lib/database'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ExpenseList } from '@/components/expenses/ExpenseList'

interface ExpensesPageProps {
  params: {
    id: string
  }
  searchParams: {
    category?: string
    startDate?: string
    endDate?: string
    page?: string
  }
}

export default async function ExpensesPage({ params, searchParams }: ExpensesPageProps) {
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

    // Get expenses with filters
    const page = parseInt(searchParams.page || '1')
    const limit = 20
    const offset = (page - 1) * limit

    const expenses = await getExpensesByFamily(params.id, userId, {
      limit,
      offset,
      category: searchParams.category,
      startDate: searchParams.startDate,
      endDate: searchParams.endDate,
    })

    // Get split data for all expenses
    const expenseSplits: Record<string, any[]> = {}
    for (const expense of expenses) {
      try {
        const splits = await getExpenseSplits(expense.id, userId)
        expenseSplits[expense.id] = splits
      } catch (error) {
        console.error(`Error fetching splits for expense ${expense.id}:`, error)
        expenseSplits[expense.id] = []
      }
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
                  Expenses
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <Link
                  href={`/family/${params.id}/expenses/add`}
                  className="btn-primary"
                >
                  Add Expense
                </Link>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <ExpenseList 
            familyId={params.id}
            family={family}
            expenses={expenses}
            searchParams={searchParams}
            currentPage={page}
            expenseSplits={expenseSplits}
          />
        </main>
      </div>
    )
  } catch (error) {
    console.error('Error loading expenses:', error)
    notFound()
  }
}
