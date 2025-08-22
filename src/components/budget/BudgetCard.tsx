'use client'

import { useState } from 'react'
import { DollarSign, Edit, Trash2, Calendar, Tag } from 'lucide-react'

interface Budget {
  id: string
  family_id: string
  name: string
  amount: number
  spent: number
  remaining: number
  category: string
  period: string
  status: 'on-track' | 'warning' | 'overspent'
  start_date: string
  end_date: string
  description?: string
  created_by: string
  created_at: string
  updated_at: string
}

interface BudgetCardProps {
  budget: Budget
  onUpdate: (budget: Budget) => void
  onDelete: (budgetId: string) => void
}

export function BudgetCard({ budget, onUpdate, onDelete }: BudgetCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overspent': return 'text-red-600 bg-red-50 border-red-200'
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'on-track': return 'text-green-600 bg-green-50 border-green-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'overspent': return '🔴'
      case 'warning': return '🟡'
      case 'on-track': return '🟢'
      default: return '⚪'
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const percentageUsed = (budget.spent / budget.amount) * 100
  const isOverspent = budget.spent > budget.amount

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/dashboard/budgets?id=${budget.id}&familyId=${budget.family_id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to delete budget')
      }

      onDelete(budget.id)
    } catch (err) {
      console.error('Error deleting budget:', err)
      alert(err instanceof Error ? err.message : 'Failed to delete budget')
    } finally {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${getStatusColor(budget.status)}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-900 mb-1">{budget.name}</h4>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Tag className="w-4 h-4" />
            <span>{budget.category}</span>
            <span>•</span>
            <span className="capitalize">{budget.period}ly</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-1">
          <button
            onClick={() => onUpdate(budget)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Edit budget"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
            title="Delete budget"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-600">Progress</span>
          <span className="font-medium text-gray-900">
            {Math.round(percentageUsed)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              isOverspent ? 'bg-red-500' :
              percentageUsed > 80 ? 'bg-yellow-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min(percentageUsed, 100)}%` }}
          ></div>
        </div>
      </div>

      {/* Amounts */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <p className="text-sm text-gray-600">Budget</p>
          <p className="text-lg font-semibold text-gray-900">{formatCurrency(budget.amount)}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Spent</p>
          <p className={`text-lg font-semibold ${
            isOverspent ? 'text-red-600' : 'text-gray-900'
          }`}>
            {formatCurrency(budget.spent)}
          </p>
        </div>
      </div>

      {/* Remaining */}
      <div className="mb-4">
        <p className="text-sm text-gray-600">Remaining</p>
        <p className={`text-xl font-bold ${
          budget.remaining < 0 ? 'text-red-600' : 'text-green-600'
        }`}>
          {formatCurrency(budget.remaining)}
        </p>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className="text-sm">{getStatusIcon(budget.status)}</span>
          <span className={`text-sm font-medium capitalize ${
            budget.status === 'overspent' ? 'text-red-600' :
            budget.status === 'warning' ? 'text-yellow-600' : 'text-green-600'
          }`}>
            {budget.status.replace('-', ' ')}
          </span>
        </div>
        <div className="flex items-center space-x-1 text-sm text-gray-500">
          <Calendar className="w-4 h-4" />
          <span>{formatDate(budget.end_date)}</span>
        </div>
      </div>

      {/* Description */}
      {budget.description && (
        <div className="pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">{budget.description}</p>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Delete Budget</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete "{budget.name}"? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
