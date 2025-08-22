'use client'

import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { PieChart as PieChartIcon, BarChart3 } from 'lucide-react'

interface EnhancedCategoryBreakdownProps {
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

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16']

export function EnhancedCategoryBreakdown({ familyId, startDate, endDate, currency }: EnhancedCategoryBreakdownProps) {
  const [data, setData] = useState<CategoryData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewType, setViewType] = useState<'pie' | 'bar'>('pie')

  useEffect(() => {
    fetchCategoryBreakdown()
  }, [familyId, startDate, endDate])

  const fetchCategoryBreakdown = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch(`/api/families/${familyId}/analytics/categories?startDate=${startDate}&endDate=${endDate}`)
      if (!response.ok) throw new Error('Failed to fetch category breakdown')
      const breakdownData = await response.json()
      setData(breakdownData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(amount)
  }

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{data.category}</p>
          <p className="text-blue-600 font-semibold">{formatCurrency(data.amount)}</p>
          <p className="text-gray-500 text-sm">{data.percentage.toFixed(1)}%</p>
        </div>
      )
    }
    return null
  }

  const renderPieChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          labelLine={false}
          label={({ category, percentage }) => `${category} ${percentage.toFixed(1)}%`}
          outerRadius={80}
          fill="#8884d8"
          dataKey="amount"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  )

  const renderBarChart = () => (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="category" stroke="#6b7280" fontSize={12} />
        <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Category Breakdown</h3>
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Category Breakdown</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load category data</p>
          <button onClick={fetchCategoryBreakdown} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Category Breakdown</h3>
        <div className="text-center text-gray-500">
          <p>No expenses found in this period</p>
        </div>
      </div>
    )
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0)
  const topCategory = data[0]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Enhanced Category Breakdown</h3>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewType('pie')}
            className={`px-3 py-1 text-xs rounded transition-colors flex items-center space-x-1 ${
              viewType === 'pie' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <PieChartIcon className="w-3 h-3" />
            <span>Pie</span>
          </button>
          <button
            onClick={() => setViewType('bar')}
            className={`px-3 py-1 text-xs rounded transition-colors flex items-center space-x-1 ${
              viewType === 'bar' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BarChart3 className="w-3 h-3" />
            <span>Bar</span>
          </button>
        </div>
      </div>

      <div className="mb-6">
        {viewType === 'pie' ? renderPieChart() : renderBarChart()}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Spending</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalAmount)}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Top Category</p>
              <p className="text-lg font-bold text-green-900">{topCategory?.category}</p>
              <p className="text-sm text-green-700">{topCategory?.percentage.toFixed(1)}% of total</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-sm font-medium text-gray-900">Category Details</h4>
        {data.map((item, index) => (
          <div key={item.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <span className="font-medium text-gray-900">{item.category}</span>
            </div>
            <div className="text-right">
              <div className="font-medium text-gray-900">{formatCurrency(item.amount)}</div>
              <div className="text-sm text-gray-500">{item.percentage.toFixed(1)}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
