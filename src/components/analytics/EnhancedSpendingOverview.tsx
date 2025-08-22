'use client'

import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { TrendingUp, TrendingDown, Minus, DollarSign, Receipt, Calendar, Target } from 'lucide-react'

interface EnhancedSpendingOverviewProps {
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

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6']

export function EnhancedSpendingOverview({ familyId, startDate, endDate, currency }: EnhancedSpendingOverviewProps) {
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
      const response = await fetch(`/api/families/${familyId}/analytics/overview?startDate=${startDate}&endDate=${endDate}`)
      if (!response.ok) throw new Error('Failed to fetch overview data')
      const overviewData = await response.json()
      setData(overviewData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(amount)
  }

  const getPercentageColor = (percentage: number) => {
    if (percentage > 0) return 'text-red-600'
    if (percentage < 0) return 'text-green-600'
    return 'text-gray-600'
  }

  const getPercentageIcon = (percentage: number) => {
    if (percentage > 0) return <TrendingUp className="w-5 h-5 text-red-500" />
    if (percentage < 0) return <TrendingDown className="w-5 h-5 text-green-500" />
    return <Minus className="w-5 h-5 text-gray-500" />
  }

  const getSpendingInsights = () => {
    if (!data) return []
    
    const insights = []
    
    if (data.percentageChange > 10) {
      insights.push({
        type: 'warning',
        message: `Spending increased significantly by ${data.percentageChange.toFixed(1)}% compared to previous period`,
        icon: '⚠️'
      })
    } else if (data.percentageChange < -10) {
      insights.push({
        type: 'success',
        message: `Great job! Spending decreased by ${Math.abs(data.percentageChange).toFixed(1)}% compared to previous period`,
        icon: '🎉'
      })
    }
    
    if (data.averagePerDay > data.previousPeriodSpending / data.periodDays * 1.2) {
      insights.push({
        type: 'info',
        message: 'Daily spending is higher than average. Consider reviewing your budget.',
        icon: '💡'
      })
    }
    
    if (data.expenseCount > 0 && data.totalSpending / data.expenseCount > 100) {
      insights.push({
        type: 'info',
        message: 'Average expense amount is high. Look for opportunities to reduce large expenses.',
        icon: '📊'
      })
    }
    
    return insights
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Spending Overview</h3>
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
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Spending Overview</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load overview data</p>
          <button onClick={fetchOverview} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!data) return null

  const insights = getSpendingInsights()

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-6">Enhanced Spending Overview</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Spending */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Spending</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(data.totalSpending)}</p>
            </div>
            <div className="w-12 h-12 bg-blue-200 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-2 flex items-center text-sm">
            <span className={`font-medium ${getPercentageColor(data.percentageChange)}`}>
              {data.percentageChange > 0 ? '+' : ''}{data.percentageChange.toFixed(1)}%
            </span>
            <span className="text-gray-500 ml-1">vs previous</span>
          </div>
        </div>

        {/* Expense Count */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Expenses</p>
              <p className="text-2xl font-bold text-green-900">{data.expenseCount}</p>
            </div>
            <div className="w-12 h-12 bg-green-200 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            {data.periodDays} days period
          </div>
        </div>

        {/* Average Per Day */}
        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Daily Average</p>
              <p className="text-2xl font-bold text-purple-900">{formatCurrency(data.averagePerDay)}</p>
            </div>
            <div className="w-12 h-12 bg-purple-200 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            Per day average
          </div>
        </div>

        {/* Previous Period */}
        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600">Previous Period</p>
              <p className="text-2xl font-bold text-orange-900">{formatCurrency(data.previousPeriodSpending)}</p>
            </div>
            <div className="w-12 h-12 bg-orange-200 rounded-lg flex items-center justify-center">
              <Target className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-2 text-sm text-gray-500">
            For comparison
          </div>
        </div>
      </div>

      {/* Trend Analysis */}
      <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-1">Trend Analysis</h4>
            <p className="text-sm text-blue-700">
              {data.percentageChange > 0 ? 'Spending is trending upward' :
               data.percentageChange < 0 ? 'Spending is trending downward' :
               'Spending is stable'}
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {getPercentageIcon(data.percentageChange)}
            <span className={`text-lg font-bold ${getPercentageColor(data.percentageChange)}`}>
              {data.percentageChange > 0 ? '+' : ''}{data.percentageChange.toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Smart Insights */}
      {insights.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">Smart Insights</h4>
          <div className="space-y-2">
            {insights.map((insight, index) => (
              <div key={index} className={`p-3 rounded-lg ${
                insight.type === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                insight.type === 'success' ? 'bg-green-50 border border-green-200' :
                'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-start space-x-2">
                  <span className="text-lg">{insight.icon}</span>
                  <p className={`text-sm ${
                    insight.type === 'warning' ? 'text-yellow-800' :
                    insight.type === 'success' ? 'text-green-800' :
                    'text-blue-800'
                  }`}>
                    {insight.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-bold text-gray-900">{formatCurrency(data.totalSpending)}</div>
          <div className="text-xs text-gray-500">Total</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-bold text-gray-900">{formatCurrency(data.averagePerDay)}</div>
          <div className="text-xs text-gray-500">Daily Avg</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-bold text-gray-900">{data.expenseCount}</div>
          <div className="text-xs text-gray-500">Expenses</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-lg font-bold text-gray-900">{data.periodDays}</div>
          <div className="text-xs text-gray-500">Days</div>
        </div>
      </div>
    </div>
  )
}
