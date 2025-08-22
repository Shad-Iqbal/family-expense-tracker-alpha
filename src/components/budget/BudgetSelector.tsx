'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Plus, Settings } from 'lucide-react'

interface Budget {
  id: string
  name: string
  amount: number
  spent: number
  remaining: number
  category: string
  period: string
  status: 'on-track' | 'warning' | 'overspent'
}

interface BudgetSelectorProps {
  familyId: string
  selectedBudgetId: string | null
  onBudgetChange: (budgetId: string | null) => void
  category?: string
  isAdmin?: boolean
}

export function BudgetSelector({ 
  familyId, 
  selectedBudgetId, 
  onBudgetChange, 
  category,
  isAdmin = false 
}: BudgetSelectorProps) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newBudget, setNewBudget] = useState({
    name: '',
    amount: '',
    category: category || '',
    period: 'month'
  })

  useEffect(() => {
    fetchBudgets()
  }, [familyId, category])

  const fetchBudgets = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const params = new URLSearchParams({ familyId })
      if (category) params.append('category', category)
      
      const response = await fetch(`/api/dashboard/budgets?${params}`)
      if (!response.ok) throw new Error('Failed to fetch budgets')
      
      const data = await response.json()
      setBudgets(data.budgets || [])
    } catch (err) {
      console.error('Error fetching budgets:', err)
      setError('Failed to fetch budgets')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBudget = async () => {
    if (!newBudget.name || !newBudget.amount || !newBudget.category) {
      alert('Please fill in all required fields')
      return
    }

    try {
      const response = await fetch('/api/dashboard/budgets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          family_id: familyId,
          name: newBudget.name,
          amount: parseFloat(newBudget.amount),
          category: newBudget.category,
          period: newBudget.period
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to create budget')
      }

      const budget = await response.json()
      setBudgets([...budgets, budget.budget])
      setNewBudget({ name: '', amount: '', category: category || '', period: 'month' })
      setShowCreateForm(false)
      
      // Auto-select the new budget
      onBudgetChange(budget.budget.id)
    } catch (err) {
      console.error('Error creating budget:', err)
      alert(err instanceof Error ? err.message : 'Failed to create budget')
    }
  }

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

  if (loading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-gray-900">Budget</h4>
          <div className="animate-pulse w-4 h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-full"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">Budget (Optional)</h4>
        {isAdmin && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Budget</span>
          </button>
        )}
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
          <p className="text-sm text-yellow-800">{error}</p>
        </div>
      )}

      {showCreateForm && isAdmin && (
        <div className="border border-gray-200 rounded-lg p-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Budget Name
            </label>
            <input
              type="text"
              value={newBudget.name}
              onChange={(e) => setNewBudget(prev => ({ ...prev, name: e.target.value }))}
              className="input-field text-sm"
              placeholder="e.g., Groceries Budget"
              maxLength={50}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount
            </label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="number"
                step="0.01"
                min="0"
                value={newBudget.amount}
                onChange={(e) => setNewBudget(prev => ({ ...prev, amount: e.target.value }))}
                className="input-field text-sm pl-10"
                placeholder="0.00"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={newBudget.category}
              onChange={(e) => setNewBudget(prev => ({ ...prev, category: e.target.value }))}
              className="input-field text-sm"
            >
              <option value="">Select category</option>
              <option value="Food & Dining">Food & Dining</option>
              <option value="Transportation">Transportation</option>
              <option value="Housing & Utilities">Housing & Utilities</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Education">Education</option>
              <option value="Shopping">Shopping</option>
              <option value="Travel">Travel</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Period
            </label>
            <select
              value={newBudget.period}
              onChange={(e) => setNewBudget(prev => ({ ...prev, period: e.target.value }))}
              className="input-field text-sm"
            >
              <option value="month">Monthly</option>
              <option value="quarter">Quarterly</option>
              <option value="year">Yearly</option>
            </select>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={handleCreateBudget}
              disabled={!newBudget.name || !newBudget.amount || !newBudget.category}
              className="btn-primary text-sm disabled:opacity-50"
            >
              Create Budget
            </button>
            <button
              onClick={() => {
                setShowCreateForm(false)
                setNewBudget({ name: '', amount: '', category: category || '', period: 'month' })
              }}
              className="btn-secondary text-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <input
            type="radio"
            id="no-budget"
            name="budget"
            checked={selectedBudgetId === null}
            onChange={() => onBudgetChange(null)}
            className="text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="no-budget" className="text-sm text-gray-700">
            No budget (personal expense)
          </label>
        </div>

        {budgets.map((budget) => (
          <div key={budget.id} className="flex items-center space-x-2">
            <input
              type="radio"
              id={`budget-${budget.id}`}
              name="budget"
              checked={selectedBudgetId === budget.id}
              onChange={() => onBudgetChange(budget.id)}
              className="text-blue-600 focus:ring-blue-500"
            />
            <label 
              htmlFor={`budget-${budget.id}`} 
              className={`flex-1 p-3 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50 ${
                selectedBudgetId === budget.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : getStatusColor(budget.status)
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-900">{budget.name}</div>
                  <div className="text-xs text-gray-500">
                    {budget.category} • {budget.period}ly
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {formatCurrency(budget.remaining)} remaining
                  </div>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs">{getStatusIcon(budget.status)} {budget.status}</span>
                <div className="w-full bg-gray-200 rounded-full h-1.5 ml-2">
                  <div 
                    className={`h-1.5 rounded-full ${
                      budget.status === 'overspent' ? 'bg-red-500' :
                      budget.status === 'warning' ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${Math.min((budget.spent / budget.amount) * 100, 100)}%` }}
                  ></div>
                </div>
              </div>
            </label>
          </div>
        ))}
      </div>

      {budgets.length === 0 && !showCreateForm && (
        <div className="text-center py-4 text-gray-500">
          <DollarSign className="w-8 h-8 mx-auto mb-2 text-gray-300" />
          <p className="text-sm">No budgets available</p>
          {isAdmin && (
            <p className="text-xs">Create a budget to track spending limits</p>
          )}
        </div>
      )}
    </div>
  )
}
