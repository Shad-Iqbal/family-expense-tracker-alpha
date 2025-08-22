'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { TagSelector } from './TagSelector'
import { BudgetSelector } from '../budget/BudgetSelector'

const expenseSchema = z.object({
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0,
    'Amount must be a positive number'
  ),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional().refine(
    (val) => !val || val.length <= 500,
    'Description is too long (max 500 characters)'
  ),
  date: z.string().min(1, 'Date is required'),
  budgetId: z.string().optional(),
  splitType: z.enum(['equal', 'percentage', 'fixed', 'individual']).optional(),
  splitData: z.any().optional(), // Will be validated based on split type
})

type ExpenseFormData = z.infer<typeof expenseSchema>

interface Family {
  id: string
  name: string
  currency: string
}

interface FamilyMember {
  id: string
  user_id: string
  name: string
  role: string
}

interface ExpenseFormProps {
  familyId: string
  family: Family
  members: FamilyMember[]
  currentUserId: string
}

const defaultCategories = [
  { name: 'Food & Dining', color: '#10B981' },
  { name: 'Transportation', color: '#3B82F6' },
  { name: 'Housing & Utilities', color: '#8B5CF6' },
  { name: 'Entertainment', color: '#F59E0B' },
  { name: 'Healthcare', color: '#EF4444' },
  { name: 'Education', color: '#06B6D4' },
  { name: 'Shopping', color: '#EC4899' },
  { name: 'Travel', color: '#84CC16' },
  { name: 'Other', color: '#6B7280' },
]

export function ExpenseForm({ familyId, family, members, currentUserId }: ExpenseFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [splitType, setSplitType] = useState<'equal' | 'percentage' | 'fixed' | 'individual' | null>(null)
  const [splitData, setSplitData] = useState<Record<string, any>>({})
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
  const [selectedBudgetId, setSelectedBudgetId] = useState<string | null>(null)
  const [showSplitOptions, setShowSplitOptions] = useState(false)

  // Find current user's role
  const currentUserMember = members.find(member => member.user_id === currentUserId)
  const isAdmin = currentUserMember?.role === 'admin'

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      description: '',
    },
  })

  const watchedAmount = watch('amount')
  const watchedCategory = watch('category')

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

  // Calculate split preview
  const getSplitPreview = () => {
    const amount = parseFloat(watchedAmount) || 0
    if (amount <= 0 || !splitType) return []

    switch (splitType) {
      case 'equal':
        const equalAmount = amount / members.length
        return members.map(member => ({
          member,
          amount: equalAmount,
          percentage: (100 / members.length).toFixed(1)
        }))
      
      case 'percentage':
        return members.map(member => {
          const percentage = splitData[member.id] || 0
          return {
            member,
            amount: (amount * percentage) / 100,
            percentage: percentage
          }
        })
      
      case 'fixed':
        return members.map(member => {
          const fixedAmount = parseFloat(splitData[member.id]) || 0
          return {
            member,
            amount: fixedAmount,
            percentage: ((fixedAmount / amount) * 100).toFixed(1)
          }
        })
      
      case 'individual':
        return members.map(member => {
          const individualAmount = parseFloat(splitData[member.id]) || 0
          return {
            member,
            amount: individualAmount,
            percentage: ((individualAmount / amount) * 100).toFixed(1)
          }
        })
      
      default:
        return []
    }
  }

  const onSubmit = async (data: ExpenseFormData) => {
    setIsSubmitting(true)
    setError(null)

    try {
      // Validate split data based on split type
      let finalSplitData = {}
      
      if (splitType) {
        switch (splitType) {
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
      }

      const response = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          familyId,
          amount: parseFloat(data.amount),
          category: data.category,
          description: data.description || '',
          date: data.date,
          budgetId: selectedBudgetId,
          splitType: splitType || null,
          splitData: Object.keys(finalSplitData).length > 0 ? finalSplitData : null,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to create expense`)
      }

      const expenseData = await response.json()

      // Update tags if any are selected
      if (selectedTagIds.length > 0) {
        try {
          const tagResponse = await fetch(`/api/expenses/${expenseData.id}/tags`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ tagIds: selectedTagIds }),
          })
          
          if (!tagResponse.ok) {
            console.warn('Failed to update tags, but expense was created successfully')
          }
        } catch (err) {
          console.warn('Failed to update tags, but expense was created successfully:', err)
        }
      }

      router.push(`/family/${familyId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  const splitPreview = getSplitPreview()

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
          <label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
            Date *
          </label>
          <input
            type="date"
            id="date"
            {...register('date')}
            className="input-field"
          />
          {errors.date && (
            <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
          )}
        </div>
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
            <option key={category.name} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.category && (
          <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          id="description"
          {...register('description')}
          rows={3}
          className="input-field"
          placeholder="What was this expense for? (optional)"
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>

      {/* Budget Selection */}
      <BudgetSelector
        familyId={familyId}
        selectedBudgetId={selectedBudgetId}
        onBudgetChange={setSelectedBudgetId}
        category={watchedCategory}
        isAdmin={isAdmin}
      />

      {/* Split Options - Optional */}
      <div className="border border-gray-200 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900">Split Options (Optional)</h4>
          <button
            type="button"
            onClick={() => setShowSplitOptions(!showSplitOptions)}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            {showSplitOptions ? 'Hide' : 'Show'} Split Options
          </button>
        </div>

        {showSplitOptions && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Split Type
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
            </div>

            {/* Split Configuration */}
            {splitType && splitType !== 'equal' && (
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

            {/* Split Preview */}
            {watchedAmount && parseFloat(watchedAmount) > 0 && splitType && (
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-3">Split Preview</h4>
                <div className="space-y-2">
                  {splitPreview.map(({ member, amount, percentage }) => (
                    <div key={member.id} className="flex justify-between items-center">
                      <span className="text-sm font-medium">{member.name}</span>
                      <div className="text-sm text-gray-600">
                        {amount.toFixed(2)} {family.currency} ({percentage}%)
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Advanced Features */}
      <div className="border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Advanced Features</h4>
        
        <div className="space-y-6">
          {/* Tags */}
          <TagSelector
            familyId={familyId}
            selectedTagIds={selectedTagIds}
            onTagsChange={setSelectedTagIds}
          />

          {/* Receipt Upload */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-900">Add Receipt (Optional)</h4>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm text-gray-600 mb-2">
                Receipt upload will be available after creating the expense
              </p>
              <p className="text-xs text-gray-500">
                You can add receipts later from the expense details page
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-6">
        <Link
          href={`/family/${familyId}`}
          className="btn-secondary"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Adding...' : 'Add Expense'}
        </button>
      </div>
    </form>
  )
}
