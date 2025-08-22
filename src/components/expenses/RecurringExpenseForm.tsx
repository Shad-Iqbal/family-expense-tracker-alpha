'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const recurringExpenseSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
    'Amount must be a positive number'
  ),
  category: z.string().min(1, 'Category is required'),
  description: z.string().max(500, 'Description is too long').optional(),
  frequency: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
  interval: z.string().refine(
    (val) => !isNaN(parseInt(val)) && parseInt(val) > 0,
    'Interval must be a positive number'
  ),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().optional(),
  split_type: z.enum(['equal', 'percentage', 'fixed', 'individual']),
})

type RecurringExpenseFormData = z.infer<typeof recurringExpenseSchema>

interface RecurringExpenseFormProps {
  familyId: string
  family: {
    id: string
    name: string
    currency: string
  }
  members: Array<{
    id: string
    user_id: string
    name: string
    role: string
  }>
  currentUserId: string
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

export function RecurringExpenseForm({ familyId, family, members, currentUserId }: RecurringExpenseFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [splitType, setSplitType] = useState<'equal' | 'percentage' | 'fixed' | 'individual'>('equal')
  const [splitData, setSplitData] = useState<Record<string, any>>({})

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RecurringExpenseFormData>({
    resolver: zodResolver(recurringExpenseSchema),
    defaultValues: {
      frequency: 'monthly',
      interval: '1',
      split_type: 'equal',
      start_date: new Date().toISOString().split('T')[0],
    },
  })

  const watchedAmount = watch('amount')
  const watchedFrequency = watch('frequency')
  const watchedInterval = watch('interval')

  // Update split type when it changes
  const handleSplitTypeChange = (newSplitType: typeof splitType) => {
    setSplitType(newSplitType)
    setSplitData({})
  }

  // Handle split data changes
  const handleSplitDataChange = (memberId: string, value: string | number) => {
    setSplitData(prev => ({
      ...prev,
      [memberId]: value
    }))
  }

  // Calculate next due date preview
  const getNextDueDatePreview = () => {
    const startDate = watch('start_date')
    if (!startDate) return null

    const date = new Date(startDate)
    const interval = parseInt(watchedInterval) || 1

    switch (watchedFrequency) {
      case 'daily':
        date.setDate(date.getDate() + interval)
        break
      case 'weekly':
        date.setDate(date.getDate() + interval * 7)
        break
      case 'monthly':
        date.setMonth(date.getMonth() + interval)
        break
      case 'yearly':
        date.setFullYear(date.getFullYear() + interval)
        break
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const onSubmit = async (data: RecurringExpenseFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      // Validate split data based on split type
      let finalSplitData = {}
      
      switch (data.split_type) {
        case 'equal':
          finalSplitData = { type: 'equal' }
          break
        
        case 'percentage':
          const totalPercentage = Object.values(splitData).reduce((sum: number, val: any) => sum + parseFloat(val || 0), 0)
          if (Math.abs(totalPercentage - 100) > 0.1) {
            throw new Error('Percentages must total 100%')
          }
          finalSplitData = { type: 'percentage', data: splitData }
          break
        
        case 'fixed':
          const totalFixed = Object.values(splitData).reduce((sum: number, val: any) => sum + parseFloat(val || 0), 0)
          if (Math.abs(totalFixed - parseFloat(data.amount)) > 0.01) {
            throw new Error('Fixed amounts must total the expense amount')
          }
          finalSplitData = { type: 'fixed', data: splitData }
          break
        
        case 'individual':
          finalSplitData = { type: 'individual', data: splitData }
          break
      }

      const response = await fetch(`/api/families/${familyId}/recurring-expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: data.name,
          amount: parseFloat(data.amount),
          category: data.category,
          description: data.description,
          frequency: data.frequency,
          interval: parseInt(data.interval),
          start_date: data.start_date,
          end_date: data.end_date || null,
          split_type: data.split_type,
          split_data: finalSplitData,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create recurring expense')
      }

      router.push(`/family/${familyId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const nextDueDatePreview = getNextDueDatePreview()

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Recurring Expense Name *
        </label>
        <input
          type="text"
          id="name"
          {...register('name')}
          className="input-field"
          placeholder="e.g., Monthly Rent, Weekly Groceries"
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount ({family.currency}) *
          </label>
          <input
            type="number"
            id="amount"
            step="0.01"
            min="0.01"
            {...register('amount')}
            className="input-field"
            placeholder="0.00"
          />
          {errors.amount && (
            <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            id="category"
            {...register('category')}
            className="input-field"
          >
            <option value="">Select a category</option>
            {defaultCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={3}
          className="input-field"
          placeholder="Optional description of this recurring expense"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label htmlFor="frequency" className="block text-sm font-medium text-gray-700 mb-2">
            Frequency *
          </label>
          <select
            id="frequency"
            {...register('frequency')}
            className="input-field"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
          {errors.frequency && (
            <p className="mt-1 text-sm text-red-600">{errors.frequency.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="interval" className="block text-sm font-medium text-gray-700 mb-2">
            Interval *
          </label>
          <input
            type="number"
            id="interval"
            min="1"
            {...register('interval')}
            className="input-field"
            placeholder="1"
          />
          {errors.interval && (
            <p className="mt-1 text-sm text-red-600">{errors.interval.message}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            Every {watchedInterval || 1} {watchedFrequency || 'monthly'}
          </p>
        </div>

        <div>
          <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-2">
            Start Date *
          </label>
          <input
            type="date"
            id="start_date"
            {...register('start_date')}
            className="input-field"
          />
          {errors.start_date && (
            <p className="mt-1 text-sm text-red-600">{errors.start_date.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-2">
          End Date (Optional)
        </label>
        <input
          type="date"
          id="end_date"
          {...register('end_date')}
          className="input-field"
        />
        <p className="mt-1 text-xs text-gray-500">
          Leave empty for no end date
        </p>
      </div>

      {/* Next Due Date Preview */}
      {nextDueDatePreview && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-1">Next Due Date Preview</h4>
          <p className="text-sm text-blue-700">{nextDueDatePreview}</p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Split Type *
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { value: 'equal', label: 'Equal Split', description: 'Split equally among all members' },
            { value: 'percentage', label: 'Percentage', description: 'Split by percentage' },
            { value: 'fixed', label: 'Fixed Amount', description: 'Specify exact amounts' },
            { value: 'individual', label: 'Individual', description: 'Individual expenses' },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSplitTypeChange(option.value as any)}
              className={`p-3 border rounded-lg text-left transition-colors ${
                splitType === option.value
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <div className="font-medium text-sm">{option.label}</div>
              <div className="text-xs text-gray-500 mt-1">{option.description}</div>
            </button>
          ))}
        </div>
        {errors.split_type && (
          <p className="mt-1 text-sm text-red-600">{errors.split_type.message}</p>
        )}
      </div>

      {/* Split Configuration */}
      {splitType !== 'equal' && (
        <div className="border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-3">Split Configuration</h4>
          <div className="space-y-3">
            {members.map((member) => (
              <div key={member.id} className="flex items-center space-x-3">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700">
                    {member.name}
                  </label>
                </div>
                <div className="w-24">
                  <input
                    type="number"
                    step={splitType === 'percentage' ? '0.1' : '0.01'}
                    min="0"
                    value={splitData[member.id] || ''}
                    onChange={(e) => handleSplitDataChange(member.id, e.target.value)}
                    className="input-field text-sm"
                    placeholder={splitType === 'percentage' ? '0' : '0.00'}
                  />
                </div>
                <div className="w-12 text-sm text-gray-500">
                  {splitType === 'percentage' ? '%' : family.currency}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between pt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Creating...' : 'Create Recurring Expense'}
        </button>
      </div>
    </form>
  )
}
