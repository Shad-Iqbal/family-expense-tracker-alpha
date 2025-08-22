'use client'

import { useState, useEffect } from 'react'

interface SpendingOverviewProps {
  familyId: string
  startDate: string
  endDate: string
  currency: string
}

interface OverviewData {
  totalSpending: number
  expenseCount: number
  averagePerDay: number
  percentageChange: number
  periodDays: number
  previousPeriodSpending: number
}

export function SpendingOverview({ familyId, startDate, endDate, currency }: SpendingOverviewProps) {
  const [data, setData] = useState<OverviewData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchOverview()
  }, [familyId, startDate, endDate])

  const fetchOverview = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `/api/families/${familyId}/analytics/overview?startDate=${startDate}&endDate=${endDate}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch overview data')
      }

      const overviewData = await response.json()
      setData(overviewData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-32"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending Overview</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load overview data</p>
          <button
            onClick={fetchOverview}
            className="mt-2 text-blue-600 hover:text-blue-800"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!data) return null

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount)
  }

  const getPercentageColor = (percentage: number) => {
    if (percentage > 0) return 'text-red-600'
    if (percentage < 0) return 'text-green-600'
    return 'text-gray-600'
  }

  const getPercentageIcon = (percentage: number) => {
    if (percentage > 0) return '↗'
    if (percentage < 0) return '↘'
    return '→'
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-6">Spending Overview</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Spending */}
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Spending</p>
              <p className="text-2xl font-bold text-blue-900">
                {formatCurrency(data.totalSpending)}
              </p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className={`font-medium ${getPercentageColor(data.percentageChange)}`}>
              {getPercentageIcon(data.percentageChange)} {Math.abs(data.percentageChange).toFixed(1)}%
            </span>
            <span className="text-gray-500 ml-1">vs previous period</span>
          </div>
        </div>

        {/* Expense Count */}
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Expenses</p>
              <p className="text-2xl font-bold text-green-900">
                {data.expenseCount}
              </p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {data.periodDays} days period
          </div>
        </div>

        {/* Average Per Day */}
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Daily Average</p>
              <p className="text-2xl font-bold text-purple-900">
                {formatCurrency(data.averagePerDay)}
              </p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Per day average
          </div>
        </div>

        {/* Previous Period */}
        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Previous Period</p>
              <p className="text-2xl font-bold text-orange-900">
                {formatCurrency(data.previousPeriodSpending)}
              </p>
            </div>
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            For comparison
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Insights</h4>
        <div className="space-y-1 text-sm text-gray-600">
          {data.percentageChange > 0 ? (
            <p>📈 Spending is up {data.percentageChange.toFixed(1)}% compared to the previous period.</p>
          ) : data.percentageChange < 0 ? (
            <p>📉 Spending is down {Math.abs(data.percentageChange).toFixed(1)}% compared to the previous period.</p>
          ) : (
            <p>➡️ Spending is unchanged compared to the previous period.</p>
          )}
          
          <p>💰 Average daily spending: {formatCurrency(data.averagePerDay)}</p>
          
          {data.expenseCount > 0 && (
            <p>📊 Average expense amount: {formatCurrency(data.totalSpending / data.expenseCount)}</p>
          )}
        </div>
      </div>
    </div>
  )
}
