'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface RecurringExpensesOverviewProps {
  familyId: string
  currency: string
}

interface RecurringExpense {
  id: string
  name: string
  amount: number
  category: string
  frequency: string
  interval: number
  next_due_date: string
  is_active: boolean
}

export function RecurringExpensesOverview({ familyId, currency }: RecurringExpensesOverviewProps) {
  const [data, setData] = useState<RecurringExpense[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecurringExpenses()
  }, [familyId])

  const fetchRecurringExpenses = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/families/${familyId}/recurring-expenses`)

      if (!response.ok) {
        throw new Error('Failed to fetch recurring expenses')
      }

      const recurringData = await response.json()
      setData(recurringData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount)
  }

  const formatFrequency = (frequency: string, interval: number) => {
    const intervalText = interval > 1 ? `every ${interval} ` : 'every '
    switch (frequency) {
      case 'daily':
        return `${intervalText}day${interval > 1 ? 's' : ''}`
      case 'weekly':
        return `${intervalText}week${interval > 1 ? 's' : ''}`
      case 'monthly':
        return `${intervalText}month${interval > 1 ? 's' : ''}`
      case 'yearly':
        return `${intervalText}year${interval > 1 ? 's' : ''}`
      default:
        return frequency
    }
  }

  const getDaysUntilDue = (nextDueDate: string) => {
    const today = new Date()
    const dueDate = new Date(nextDueDate)
    const diffTime = dueDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getDueStatus = (nextDueDate: string) => {
    const daysUntilDue = getDaysUntilDue(nextDueDate)
    if (daysUntilDue < 0) return { status: 'overdue', color: 'text-red-600', bg: 'bg-red-100' }
    if (daysUntilDue === 0) return { status: 'due today', color: 'text-orange-600', bg: 'bg-orange-100' }
    if (daysUntilDue <= 7) return { status: 'due soon', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    return { status: 'upcoming', color: 'text-green-600', bg: 'bg-green-100' }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recurring Expenses</h3>
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recurring Expenses</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load recurring expenses</p>
          <button
            onClick={fetchRecurringExpenses}
            className="mt-2 text-blue-600 hover:text-blue-800"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const activeExpenses = data.filter(expense => expense.is_active)
  const totalMonthlyValue = activeExpenses.reduce((sum, expense) => {
    let monthlyValue = expense.amount
    switch (expense.frequency) {
      case 'daily':
        monthlyValue = expense.amount * 30 * expense.interval
        break
      case 'weekly':
        monthlyValue = expense.amount * 4.33 * expense.interval
        break
      case 'monthly':
        monthlyValue = expense.amount * expense.interval
        break
      case 'yearly':
        monthlyValue = expense.amount / 12 * expense.interval
        break
    }
    return sum + monthlyValue
  }, 0)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Recurring Expenses</h3>
        <Link
          href={`/family/${familyId}/recurring-expenses/add`}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Add Recurring
        </Link>
      </div>

      {activeExpenses.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
          <p className="text-gray-500 mb-2">No recurring expenses set up</p>
          <p className="text-sm text-gray-400">Create recurring expenses to track regular payments</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">Active Expenses</p>
                  <p className="text-2xl font-bold text-blue-900">{activeExpenses.length}</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">Monthly Value</p>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(totalMonthlyValue)}</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">Due This Week</p>
                  <p className="text-2xl font-bold text-purple-900">
                    {activeExpenses.filter(expense => getDaysUntilDue(expense.next_due_date) <= 7).length}
                  </p>
                </div>
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Recurring Expenses List */}
          <div className="space-y-3">
            {activeExpenses.map((expense) => {
              const dueStatus = getDueStatus(expense.next_due_date)
              const daysUntilDue = getDaysUntilDue(expense.next_due_date)
              
              return (
                <div key={expense.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-gray-900">{expense.name}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${dueStatus.bg} ${dueStatus.color}`}>
                        {dueStatus.status}
                      </span>
                    </div>
                    <div className="mt-1 text-sm text-gray-600">
                      {expense.category} • {formatFrequency(expense.frequency, expense.interval)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {formatCurrency(expense.amount)}
                    </div>
                    <div className="text-sm text-gray-500">
                      {daysUntilDue < 0 ? `${Math.abs(daysUntilDue)} days overdue` :
                       daysUntilDue === 0 ? 'Due today' :
                       daysUntilDue === 1 ? 'Due tomorrow' :
                       `Due in ${daysUntilDue} days`}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Insights */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Insights</h4>
            <div className="space-y-1 text-sm text-gray-600">
              <p>💰 Total monthly recurring expenses: {formatCurrency(totalMonthlyValue)}</p>
              <p>📅 {activeExpenses.filter(expense => getDaysUntilDue(expense.next_due_date) <= 7).length} expenses due this week</p>
              <p>📊 Average recurring expense: {formatCurrency(activeExpenses.reduce((sum, exp) => sum + exp.amount, 0) / activeExpenses.length)}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
