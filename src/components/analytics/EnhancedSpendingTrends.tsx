'use client'

import { useState, useEffect } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  BarChart,
  Bar
} from 'recharts'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface EnhancedSpendingTrendsProps {
  familyId: string
  startDate: string
  endDate: string
  currency: string
}

interface TrendData {
  period: string
  amount: number
}

interface ChartData {
  name: string
  amount: number
  date: string
}

export function EnhancedSpendingTrends({ familyId, startDate, endDate, currency }: EnhancedSpendingTrendsProps) {
  const [data, setData] = useState<TrendData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [groupBy, setGroupBy] = useState<'day' | 'week' | 'month'>('day')
  const [chartType, setChartType] = useState<'line' | 'area' | 'bar'>('line')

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

  const transformDataForChart = (): ChartData[] => {
    return data.map(item => ({
      name: formatPeriod(item.period),
      amount: item.amount,
      date: item.period
    }))
  }

  const getTrendAnalysis = () => {
    if (data.length < 2) return null

    const firstHalf = data.slice(0, Math.ceil(data.length / 2))
    const secondHalf = data.slice(Math.ceil(data.length / 2))

    const firstHalfAvg = firstHalf.reduce((sum, item) => sum + item.amount, 0) / firstHalf.length
    const secondHalfAvg = secondHalf.reduce((sum, item) => sum + item.amount, 0) / secondHalf.length

    const change = ((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100

    return {
      change,
      trend: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
      firstHalfAvg,
      secondHalfAvg
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-blue-600 font-semibold">
            {formatCurrency(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  const renderChart = () => {
    const chartData = transformDataForChart()

    if (chartType === 'line') {
      return (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      )
    }

    if (chartType === 'area') {
      return (
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="amount" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
          </AreaChart>
        </ResponsiveContainer>
      )
    }

    if (chartType === 'bar') {
      return (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Spending Trends</h3>
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Spending Trends</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load trends data</p>
          <button onClick={fetchTrends} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Spending Trends</h3>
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
  const trendAnalysis = getTrendAnalysis()

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Enhanced Spending Trends</h3>
        <div className="flex items-center space-x-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['line', 'area', 'bar'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setChartType(type)}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  chartType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['day', 'week', 'month'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setGroupBy(period)}
                className={`px-3 py-1 text-xs rounded transition-colors ${
                  groupBy === period ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-6">{renderChart()}</div>

      {trendAnalysis && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-1">Trend Analysis</h4>
              <p className="text-sm text-gray-600">
                {trendAnalysis.trend === 'up' ? 'Spending is trending upward' :
                 trendAnalysis.trend === 'down' ? 'Spending is trending downward' :
                 'Spending is stable'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {trendAnalysis.trend === 'up' ? (
                <TrendingUp className="w-5 h-5 text-red-500" />
              ) : trendAnalysis.trend === 'down' ? (
                <TrendingDown className="w-5 h-5 text-green-500" />
              ) : (
                <Minus className="w-5 h-5 text-gray-500" />
              )}
              <span className={`text-lg font-bold ${
                trendAnalysis.trend === 'up' ? 'text-red-600' :
                trendAnalysis.trend === 'down' ? 'text-green-600' :
                'text-gray-600'
              }`}>
                {trendAnalysis.change > 0 ? '+' : ''}{trendAnalysis.change.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(totalAmount)}</div>
          <div className="text-xs text-gray-500">Total</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(averageAmount)}</div>
          <div className="text-xs text-gray-500">Average</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(maxAmount)}</div>
          <div className="text-xs text-gray-500">Peak</div>
        </div>
        <div className="text-center p-3 bg-gray-50 rounded-lg">
          <div className="text-2xl font-bold text-gray-900">{formatCurrency(minAmount)}</div>
          <div className="text-xs text-gray-500">Lowest</div>
        </div>
      </div>
    </div>
  )
}
