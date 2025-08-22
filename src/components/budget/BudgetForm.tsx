'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { DollarSign, Calendar } from 'lucide-react'

const budgetSchema = z.object({
  name: z.string().min(1, 'Budget name is required').max(100, 'Budget name is too long'),
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
    'Amount must be a positive number'
  ),
  category: z.string().min(1, 'Category is required'),
  period: z.enum(['month', 'quarter', 'year']),
  description: z.string().optional().refine(
    (val) => !val || val.length <= 500,
    'Description is too long (max 500 characters)'
  ),
})

type BudgetFormData = z.infer<typeof budgetSchema>

interface Budget {
  id: string
  family_id: string
  name: string
  amount: number
  category: string
  period: string
  description?: string
  start_date: string
  end_date: string
  spent: number
  remaining: number
  status: 'on-track' | 'warning' | 'overspent'
  created_by: string
  created_at: string
  updated_at: string
}

interface BudgetFormProps {
  familyId: string
  budget?: Budget | null
  onSuccess: (budget: Budget) => void
  onCancel: () => void
}

const categories = [
  'Food & Dining',
  'Transportation',
  'Housing & Utilities',
  'Entertainment',
  'Healthcare',
  'Education',
  'Shopping',
  'Travel',
  'Other'
]

export function BudgetForm({ familyId, budget, onSuccess, onCancel }: BudgetFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isFormReady, setIsFormReady] = useState(false)



  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema),
    defaultValues: {
      name: budget?.name || '',
      amount: budget?.amount?.toString() || '',
      category: budget?.category || '',
      period: (budget?.period as 'month' | 'quarter' | 'year') || 'month',
      description: budget?.description || '',
    },
  })

  useEffect(() => {
    // Ensure form is ready after hydration
    setIsFormReady(true)
  }, [])

  const watchedPeriod = watch('period')

  const getPeriodDates = (period: string) => {
    const now = new Date()
    let startDate: Date
    let endDate: Date

    switch (period) {
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
        break
      case 'quarter':
        const quarter = Math.floor(now.getMonth() / 3)
        startDate = new Date(now.getFullYear(), quarter * 3, 1)
        endDate = new Date(now.getFullYear(), (quarter + 1) * 3, 0)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        endDate = new Date(now.getFullYear(), 11, 31)
        break
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    }

    return {
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0]
    }
  }

  const onSubmit = async (data: BudgetFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      const periodDates = getPeriodDates(data.period)
      const payload = {
        family_id: familyId,
        name: data.name,
        amount: parseFloat(data.amount),
        category: data.category,
        period: data.period,
        description: data.description || '',
        start_date: periodDates.start_date,
        end_date: periodDates.end_date
      }



      const url = budget 
        ? `/api/dashboard/budgets` 
        : '/api/dashboard/budgets'
      
      const method = budget ? 'PUT' : 'POST'
      const body = budget ? { id: budget.id, ...payload } : payload

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to ${budget ? 'update' : 'create'} budget`)
      }

      const result = await response.json()
      
      // Add the calculated fields to match the expected interface
      const budgetWithSpending: Budget = {
        ...result.budget,
        spent: budget?.spent || 0,
        remaining: budget?.remaining || result.budget.amount,
        status: budget?.status || 'on-track',
        created_by: result.budget.created_by || 'unknown',
        created_at: result.budget.created_at || new Date().toISOString(),
        updated_at: result.budget.updated_at || new Date().toISOString()
      }
      
      onSuccess(budgetWithSpending)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const periodDates = getPeriodDates(watchedPeriod)

  // Show loading state while form is initializing
  if (!isFormReady) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="space-y-4">
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">
            {budget ? 'Edit Budget' : 'Create New Budget'}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-sm text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Budget Name *
            </label>
            <input
              type="text"
              id="name"
              {...register('name')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Groceries Budget"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
              Amount *
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                id="amount"
                step="0.01"
                min="0.01"
                {...register('amount')}
                className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="0.00"
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              {...register('category')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="period" className="block text-sm font-medium text-gray-700 mb-2">
              Period *
            </label>
            <select
              id="period"
              {...register('period')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="month">Monthly</option>
              <option value="quarter">Quarterly</option>
              <option value="year">Yearly</option>
            </select>
            {errors.period && (
              <p className="mt-1 text-sm text-red-600">{errors.period.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description (Optional)
          </label>
          <textarea
            id="description"
            {...register('description')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add a description for this budget..."
          />
          {errors.description && (
            <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        {/* Period Preview */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Budget Period</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Start:</span>
              <span className="ml-2 font-medium text-gray-900">
                {formatDate(periodDates.start_date)}
              </span>
            </div>
            <div>
              <span className="text-gray-600">End:</span>
              <span className="ml-2 font-medium text-gray-900">
                {formatDate(periodDates.end_date)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-6">
          <button
            type="button"
            onClick={onCancel}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting 
              ? (budget ? 'Updating...' : 'Creating...') 
              : (budget ? 'Update Budget' : 'Create Budget')
            }
          </button>
        </div>
      </form>
    </div>
  )
}
