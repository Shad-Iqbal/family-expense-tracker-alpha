'use client'

import { useState } from 'react'
import Link from 'next/link'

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
  receipt_url?: string | null
  tags?: string[]
  is_recurring?: boolean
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

interface ExpenseCardProps {
  expense: Expense
  family: Family
  familyId: string
  splits?: ExpenseSplit[]
}

const categoryColors: Record<string, string> = {
  'Food & Dining': 'bg-green-100 text-green-800',
  'Transportation': 'bg-blue-100 text-blue-800',
  'Housing & Utilities': 'bg-purple-100 text-purple-800',
  'Entertainment': 'bg-yellow-100 text-yellow-800',
  'Healthcare': 'bg-red-100 text-red-800',
  'Education': 'bg-cyan-100 text-cyan-800',
  'Shopping': 'bg-pink-100 text-pink-800',
  'Travel': 'bg-lime-100 text-lime-800',
  'Other': 'bg-gray-100 text-gray-800',
}

const splitTypeLabels: Record<string, string> = {
  equal: 'Equal Split',
  percentage: 'Percentage',
  fixed: 'Fixed Amount',
  individual: 'Individual',
}

export function ExpenseCard({ expense, family, familyId, splits }: ExpenseCardProps) {
  const [showDetails, setShowDetails] = useState(false)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getCategoryColor = (category: string) => {
    return categoryColors[category] || categoryColors['Other']
  }

  const getSplitSummary = () => {
    switch (expense.split_type) {
      case 'equal':
        return 'Split equally among all members'
      case 'percentage':
        return 'Split by percentage'
      case 'fixed':
        return 'Split by fixed amounts'
      case 'individual':
        return 'Individual expenses'
      default:
        return 'Unknown split type'
    }
  }

  return (
    <div className="p-6 hover:bg-gray-50 transition-colors">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(expense.category)}`}>
              {expense.category}
            </span>
            {expense.is_recurring && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Recurring
              </span>
            )}
            <span className="text-sm text-gray-500">
              {formatDate(expense.date)}
            </span>
            <span className="text-sm text-gray-500">
              {formatTime(expense.created_at)}
            </span>
          </div>
          
          <h3 className="text-lg font-medium text-gray-900 mb-1">
            {expense.description}
          </h3>
          
          {/* Tags */}
          {expense.tags && expense.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {expense.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Paid by: {expense.paid_by}</span>
            <span>Split: {splitTypeLabels[expense.split_type]}</span>
            {expense.receipt_url && (
              <span className="text-blue-600 hover:text-blue-800">
                <a href={expense.receipt_url} target="_blank" rel="noopener noreferrer">
                  View Receipt
                </a>
              </span>
            )}
          </div>

          {/* Split Details */}
          {showDetails && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Split Details</h4>
              <div className="text-sm text-gray-600">
                {getSplitSummary()}
              </div>
              {splits && splits.length > 0 ? (
                <div className="mt-2 space-y-1">
                  {splits.map((split) => (
                    <div key={split.member_id} className="flex justify-between">
                      <span>{split.member_name}:</span>
                      <span>
                        {split.amount.toFixed(2)} {family.currency} ({split.percentage.toFixed(1)}%)
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500 mt-2">
                  Split details not available
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3 ml-4">
          <div className="text-right">
            <div className="text-xl font-bold text-gray-900">
              {expense.amount.toFixed(2)} {family.currency}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-gray-400 hover:text-gray-600"
              title="Toggle details"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            
            <Link
              href={`/family/${familyId}/expenses/${expense.id}/edit`}
              className="text-gray-400 hover:text-gray-600"
              title="Edit expense"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
