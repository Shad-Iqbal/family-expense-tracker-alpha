'use client'

import { useState, useEffect } from 'react'

interface SpendingTrendsProps {
  familyId: string
  startDate: string
  endDate: string
  currency: string
}

interface TrendData {
  period: string
  amount: number
}

export function SpendingTrends({ familyId, startDate, endDate, currency }: SpendingTrendsProps) {
  const [data, setData] = useState<TrendData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('day')

  useEffect(() => {
    fetchTrends()
  }, [familyId, startDate, endDate, groupBy])

  const fetchTrends = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `/api/families/${familyId}/analytics/trends?startDate=${startDate}&endDate=${endDate}&groupBy=${groupBy}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch trends data')
      }

      const trendsData = await response.json()
      setData(trendsData)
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

  const formatPeriod = (period: string) => {
    if (groupBy === 'day') {
      return new Date(period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } else if (groupBy === 'week') {
      return new Date(period).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    } else {
      const [year, month] = period.split('-')
      return new Date(parseInt(year), parseInt(month) - 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    }
  }

  const renderLineChart = () => {
    if (data.length === 0) return null

    const maxAmount = Math.max(...data.map(d => d.amount))
    const minAmount = Math.min(...data.map(d => d.amount))
    const range = maxAmount - minAmount || 1

    const points = data.map((item, index) => {
      const x = (index / (data.length - 1)) * 200 + 20
      const y = 120 - ((item.amount - minAmount) / range) * 80
      return `${x},${y}`
    }).join(' ')

    return (
      <svg className="w-full h-32" viewBox="0 0 240 140">
        {/* Grid lines */}
        {[...Array(4)].map((_, i) => (
          <line
            key={i}
            x1="20"
            y1={30 + i * 20}
            x2="220"
            y2={30 + i * 20}
            stroke="#E5E7EB"
            strokeWidth="1"
          />
        ))}

        {/* Line chart */}
        <polyline
          fill="none"
          stroke="#3B82F6"
          strokeWidth="2"
          points={points}
        />

        {/* Data points */}
        {data.map((item, index) => {
          const x = (index / (data.length - 1)) * 200 + 20
          const y = 120 - ((item.amount - minAmount) / range) * 80
          return (
            <circle
              key={index}
              cx={x}
              cy={y}
              r="3"
              fill="#3B82F6"
            />
          )
        })}

        {/* Y-axis labels */}
        {[...Array(4)].map((_, i) => {
          const amount = maxAmount - (i * range / 3)
          return (
            <text
              key={i}
              x="10"
              y={35 + i * 20}
              fontSize="10"
              fill="#6B7280"
              textAnchor="end"
            >
              {formatCurrency(amount)}
            </text>
          )
        })}
      </svg>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending Trends</h3>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending Trends</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load trends data</p>
          <button
            onClick={fetchTrends}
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
        <h3 className="text-lg font-medium text-gray-900 mb-4">Spending Trends</h3>
        <div className="text-center text-gray-500">
          <p>No spending data found in this period</p>
        </div>
      </div>
    )
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)
  const averageAmount = totalAmount / data.length
  const maxAmount = Math.max(...data.map(d => d.amount))
  const minAmount = Math.min(...data.map(d => d.amount))

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Spending Trends</h3>
        <div className="flex space-x-1">
          {(['day', 'week', 'month'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setGroupBy(period)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                groupBy === period
                  ? 'bg-blue-100 text-blue-700'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="mb-4">
        {renderLineChart()}
      </div>

      {/* Recent Data Points */}
      <div className="space-y-2">
        {data.slice(-5).map((item, index) => (
          <div key={index} className="flex items-center justify-between text-sm">
            <span className="text-gray-600">{formatPeriod(item.period)}</span>
            <span className="font-medium text-gray-900">{formatCurrency(item.amount)}</span>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Average:</span>
            <span className="ml-2 font-medium text-gray-900">{formatCurrency(averageAmount)}</span>
          </div>
          <div>
            <span className="text-gray-600">Peak:</span>
            <span className="ml-2 font-medium text-gray-900">{formatCurrency(maxAmount)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
