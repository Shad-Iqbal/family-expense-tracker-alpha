'use client'

import { useState, useEffect } from 'react'
import { BudgetCard } from './BudgetCard'
import { BudgetFormSimple } from './BudgetFormSimple'
import { Plus, Search, Filter, AlertCircle } from 'lucide-react'

interface Budget {
  id: string
  family_id: string
  name: string
  amount: number
  category: string
  period: string
  start_date: string
  end_date: string
  description?: string
  created_by: string
  created_at: string
  updated_at: string
  spent: number
  remaining: number
  status: 'on-track' | 'warning' | 'overspent'
}

interface BudgetListProps {
  familyId: string
  onBudgetUpdate?: () => void
}

export function BudgetList({ familyId, onBudgetUpdate }: BudgetListProps) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('')

  useEffect(() => {
    fetchBudgets()
  }, [familyId])

  const fetchBudgets = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch(`/api/dashboard/budgets?familyId=${familyId}`)
      if (!response.ok) {
        const errorData = await response.json()
        if (errorData.error && errorData.error.includes('Could not find the table')) {
          throw new Error('BUDGETS_TABLE_MISSING')
        }
        throw new Error('Failed to fetch budgets')
      }
      
      const data = await response.json()
      setBudgets(data.budgets || [])
    } catch (err) {
      console.error('Error fetching budgets:', err)
      if (err instanceof Error && err.message === 'BUDGETS_TABLE_MISSING') {
        setError('BUDGETS_TABLE_MISSING')
      } else {
        setError('Failed to fetch budgets')
      }
    } finally {
      setLoading(false)
    }
  }

  const addBudget = (newBudget: Budget) => {
    setBudgets([...budgets, newBudget])
    setShowCreateForm(false)
    onBudgetUpdate?.()
  }

  const updateBudget = (updatedBudget: Budget) => {
    setBudgets(budgets.map(b => b.id === updatedBudget.id ? updatedBudget : b))
    onBudgetUpdate?.()
  }

  const deleteBudget = (budgetId: string) => {
    setBudgets(budgets.filter(b => b.id !== budgetId))
    onBudgetUpdate?.()
  }

  const stats = {
    total: budgets.length,
    active: budgets.filter(b => b.status === 'on-track').length,
    warning: budgets.filter(b => b.status === 'warning').length,
    overspent: budgets.filter(b => b.status === 'overspent').length,
    totalBudget: budgets.reduce((sum, b) => sum + b.amount, 0),
    totalSpent: budgets.reduce((sum, b) => sum + b.spent, 0),
    totalRemaining: budgets.reduce((sum, b) => sum + b.remaining, 0)
  }

  const filteredBudgets = budgets.filter(budget => {
    const matchesSearch = budget.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         budget.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !filterCategory || budget.category === filterCategory
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Family Budgets</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error === 'BUDGETS_TABLE_MISSING') {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Family Budgets</h3>
        <div className="text-center py-8">
          <AlertCircle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">Database Setup Required</h4>
          <p className="text-gray-600 mb-4">
            The budgets feature needs to be set up in your database first.
          </p>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-left">
            <h5 className="font-medium text-orange-800 mb-2">To fix this:</h5>
            <ol className="text-sm text-orange-700 space-y-1">
              <li>1. Go to your Supabase dashboard</li>
              <li>2. Navigate to SQL Editor</li>
              <li>3. Run the budgets migration SQL</li>
              <li>4. Refresh this page</li>
            </ol>
          </div>
          <button 
            onClick={fetchBudgets} 
            className="mt-4 bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Family Budgets</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load budgets</p>
          <button onClick={fetchBudgets} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6">
        <h3 className="text-lg font-medium text-gray-900">Family Budgets</h3>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-primary flex items-center space-x-2 mt-2 sm:mt-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Budget</span>
        </button>
      </div>

      {/* Stats Overview */}
      {budgets.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-blue-600">Total Budgets</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
            <div className="text-sm text-green-600">On Track</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.warning}</div>
            <div className="text-sm text-yellow-600">Warning</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{stats.overspent}</div>
            <div className="text-sm text-red-600">Overspent</div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      {budgets.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search budgets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {Array.from(new Set(budgets.map(b => b.category))).map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      )}

      {/* Create Budget Form */}
      {showCreateForm && (
        <div className="mb-6">
          <BudgetFormSimple
            familyId={familyId}
            onSuccess={addBudget}
            onCancel={() => setShowCreateForm(false)}
          />
        </div>
      )}

      {/* Budgets Grid */}
      {budgets.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-gray-400">$</span>
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No budgets yet</h4>
          <p className="text-gray-600 mb-4">
            {showCreateForm 
              ? 'Fill out the form above to create your first budget'
              : 'No budgets have been created for this family yet'
            }
          </p>
          {!showCreateForm && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="btn-primary"
            >
              Create Your First Budget
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBudgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onUpdate={updateBudget}
              onDelete={deleteBudget}
            />
          ))}
        </div>
      )}

      {/* No Results */}
      {budgets.length > 0 && filteredBudgets.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No budgets match your search criteria</p>
        </div>
      )}
    </div>
  )
}
