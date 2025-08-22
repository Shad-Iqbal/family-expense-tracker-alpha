'use client'

import { useState, useEffect } from 'react'

interface CategoryBreakdownProps {
  familyId: string
  startDate: string
  endDate: string
  currency: string
}

interface CategoryData {
  category: string
  amount: number
  percentage: number
}

const categoryColors = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
]

export function CategoryBreakdown({ familyId, startDate, endDate, currency }: CategoryBreakdownProps) {
  const [data, setData] = useState<CategoryData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCategoryBreakdown()
  }, [familyId, startDate, endDate])

  const fetchCategoryBreakdown = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `/api/families/${familyId}/analytics/categories?startDate=${startDate}&endDate=${endDate}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch category breakdown')
      }

      const breakdownData = await response.json()
      setData(breakdownData)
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

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
        <div className="animate-pulse space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3">
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="flex-1 h-4 bg-gray-200 rounded"></div>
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
        <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load category data</p>
          <button
            onClick={fetchCategoryBreakdown}
            className="mt-2 text-blue-600 hover:text-blue-800"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
        <div className="text-center text-gray-500">
          <p>No expenses found in this period</p>
        </div>
      </div>
    )
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Category Breakdown</h3>
      
      {/* Pie Chart Visualization */}
      <div className="mb-6">
        <div className="relative w-32 h-32 mx-auto">
          <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 32 32">
            {data.map((item, index) => {
              const percentage = item.percentage / 100
              const circumference = 2 * Math.PI * 14 // radius = 14
              const strokeDasharray = circumference * percentage
              const strokeDashoffset = circumference * (1 - percentage)
              const color = categoryColors[index % categoryColors.length]
              
              return (
                <circle
                  key={item.category}
                  cx="16"
                  cy="16"
                  r="14"
                  fill="none"
                  stroke={color}
                  strokeWidth="4"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transformOrigin: '50% 50%',
                    transform: `rotate(${index * 360 / data.length}deg)`
                  }}
                />
              )
            })}
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-lg font-bold text-gray-900">
                {formatCurrency(totalAmount)}
              </div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Category List */}
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={item.category} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: categoryColors[index % categoryColors.length] }}
              />
              <span className="text-sm font-medium text-gray-900">
                {item.category}
              </span>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {formatCurrency(item.amount)}
              </div>
              <div className="text-xs text-gray-500">
                {item.percentage.toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between text-sm">
          <span className="text-gray-600">Top category:</span>
          <span className="font-medium text-gray-900">
            {data[0]?.category} ({data[0]?.percentage.toFixed(1)}%)
          </span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span className="text-gray-600">Categories:</span>
          <span className="font-medium text-gray-900">{data.length}</span>
        </div>
      </div>
    </div>
  )
}
