'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ExpenseCard } from './ExpenseCard'
import { ExpenseFilters } from './ExpenseFilters'

interface Family {
  id: string
  name: string
  currency: string
}

interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  paid_by: string
  split_type: string
  split_data: any
  created_by: string
  created_at: string
}

interface ExpenseSplit {
  member_id: string
  member_name: string
  user_id: string
  amount: number
  percentage: number
}

interface ExpenseListProps {
  familyId: string
  family: Family
  expenses: Expense[]
  searchParams: Record<string, string>
  currentPage: number
  expenseSplits?: Record<string, ExpenseSplit[]>
}

const defaultCategories = [
  'Food & Dining',
  'Transportation',
  'Housing & Utilities',
  'Entertainment',
  'Healthcare',
  'Education',
  'Shopping',
  'Travel',
  'Other',
]

export function ExpenseList({ familyId, family, expenses, searchParams, currentPage, expenseSplits }: ExpenseListProps) {
  const [showFilters, setShowFilters] = useState(false)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const getTotalAmount = () => {
    return expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  }

  const getCategoryBreakdown = () => {
    const breakdown = expenses.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount)
      return acc
    }, {} as Record<string, number>)

    return Object.entries(breakdown)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
  }

  const buildFilterUrl = (newParams: Record<string, string>) => {
    const params = new URLSearchParams(searchParams)
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
    })
    
    // Reset to page 1 when filters change
    params.delete('page')
    
    return `?${params.toString()}`
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {getTotalAmount().toFixed(2)} {family.currency}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Number of Expenses</p>
              <p className="text-2xl font-bold text-gray-900">{expenses.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Categories</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(expenses.map(e => e.category)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="btn-secondary"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
              </svg>
              Filters
            </button>
            
            {/* Active filters display */}
            {(searchParams.category || searchParams.startDate || searchParams.endDate) && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500">Active filters:</span>
                {searchParams.category && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    Category: {searchParams.category}
                    <Link href={buildFilterUrl({ category: '' })} className="ml-1 text-blue-600 hover:text-blue-800">
                      ×
                    </Link>
                  </span>
                )}
                {(searchParams.startDate || searchParams.endDate) && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Date range
                    <Link href={buildFilterUrl({ startDate: '', endDate: '' })} className="ml-1 text-green-600 hover:text-green-800">
                      ×
                    </Link>
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Link
              href={`/family/${familyId}/expenses/add`}
              className="btn-primary"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Expense
            </Link>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <ExpenseFilters 
            searchParams={searchParams}
            buildFilterUrl={buildFilterUrl}
            categories={defaultCategories}
          />
        )}
      </div>

      {/* Expenses List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {expenses.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No expenses found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {Object.keys(searchParams).length > 0 
                ? 'Try adjusting your filters or add a new expense.'
                : 'Get started by adding your first expense.'
              }
            </p>
            <div className="mt-6">
              <Link
                href={`/family/${familyId}/expenses/add`}
                className="btn-primary"
              >
                Add Expense
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {expenses.map((expense) => (
              <ExpenseCard
                key={expense.id}
                expense={expense}
                family={family}
                familyId={familyId}
                splits={expenseSplits?.[expense.id]}
              />
            ))}
          </div>
        )}
      </div>

      {/* Category Breakdown */}
      {expenses.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
          <div className="space-y-3">
            {getCategoryBreakdown().map(({ category, amount }) => (
              <div key={category} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">{category}</span>
                </div>
                <span className="text-sm text-gray-600">
                  {amount.toFixed(2)} {family.currency}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
