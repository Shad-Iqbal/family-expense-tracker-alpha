'use client'

import { useState, useEffect } from 'react'
import { DollarSign, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'
import Link from 'next/link'

interface Budget {
  family_id: string
  id: string
  name: string
  amount: number
  spent: number
  remaining: number
  category: string
  period: string
  status: 'on-track' | 'warning' | 'overspent'
}

interface BudgetOverviewProps {
  familyId: string
  isAdmin?: boolean
}

export function BudgetOverview({ familyId, isAdmin = false }: BudgetOverviewProps) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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

  const summary = {
    total: budgets.length,
    active: budgets.filter(b => b.status === 'on-track').length,
    warning: budgets.filter(b => b.status === 'warning').length,
    overspent: budgets.filter(b => b.status === 'overspent').length,
    totalBudget: budgets.reduce((sum, b) => sum + b.amount, 0),
    totalSpent: budgets.reduce((sum, b) => sum + b.spent, 0),
    totalRemaining: budgets.reduce((sum, b) => sum + b.remaining, 0)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Overview</h3>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (error === 'BUDGETS_TABLE_MISSING') {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Overview</h3>
        <div className="text-center py-4">
          <p className="text-gray-500 text-sm">Budget feature not set up yet</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Budget Overview</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load budget data</p>
          <button onClick={fetchBudgets} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (budgets.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Budget Overview</h3>
          {isAdmin && (
            <Link
              href={`/family/${familyId}/budgets`}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Manage Budgets
            </Link>
          )}
        </div>
        <div className="text-center py-8">
          <DollarSign className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500 mb-2">No budgets set up</p>
          {isAdmin && (
            <Link
              href={`/family/${familyId}/budgets`}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              Create your first budget
            </Link>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Budget Overview</h3>
        <Link
          href={`/family/${familyId}/budgets`}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          View All
        </Link>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Budget</p>
              <p className="text-lg font-bold text-blue-900">{formatCurrency(summary.totalBudget)}</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Remaining</p>
              <p className="text-lg font-bold text-green-900">{formatCurrency(summary.totalRemaining)}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Status Summary */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">On Track</span>
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="font-medium text-green-600">{summary.active}</span>
          </div>
        </div>

        {summary.warning > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Warning</span>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="font-medium text-yellow-600">{summary.warning}</span>
            </div>
          </div>
        )}

        {summary.overspent > 0 && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Overspent</span>
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <span className="font-medium text-red-600">{summary.overspent}</span>
            </div>
          </div>
        )}
      </div>

      {/* Recent Budgets */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-3">Recent Budgets</h4>
        <div className="space-y-2">
          {budgets.slice(0, 3).map((budget) => {
            const percentageUsed = (budget.spent / budget.amount) * 100
            return (
              <div key={budget.id} className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{budget.name}</p>
                  <p className="text-xs text-gray-500">{budget.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                  </p>
                  <div className="w-16 bg-gray-200 rounded-full h-1 mt-1">
                    <div 
                      className={`h-1 rounded-full ${
                        budget.status === 'overspent' ? 'bg-red-500' :
                        budget.status === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(percentageUsed, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
