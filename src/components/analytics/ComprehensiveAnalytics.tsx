'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Users, TrendingUp, Calendar, Target, AlertCircle, BarChart3, PieChart, Activity } from 'lucide-react'

interface AnalyticsStats {
  totalFamilies: number
  totalMembers: number
  totalSpending: number
  averageSpendingPerFamily: number
  recentExpenses: number
  upcomingPayments: number
  overdueBalances: number
  currency: string
  spendingByCategory?: { category: string; amount: number }[]
  spendingByMonth?: { month: string; amount: number }[]
  topSpendingFamilies?: { name: string; amount: number }[]
}

interface ComprehensiveAnalyticsProps {
  userId: string
}

export function ComprehensiveAnalytics({ userId }: ComprehensiveAnalyticsProps) {
  const [stats, setStats] = useState<AnalyticsStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAnalyticsStats()
  }, [userId])

  const fetchAnalyticsStats = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/dashboard/stats')
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch analytics stats')
      }
      
      const data = await response.json()
      setStats(data)
    } catch (err) {
      console.error('Analytics stats error:', err)
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    if (!stats) return '$0.00'
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: stats.currency || 'USD',
    }).format(amount)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="text-center text-gray-500">
          <AlertCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>Failed to load analytics</p>
          <button onClick={fetchAnalyticsStats} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!stats) return null

  const mainStatCards = [
    {
      title: 'Total Families',
      value: stats.totalFamilies,
      change: '+2 this month',
      icon: <Users className="w-6 h-6 text-blue-600" />,
      color: 'blue',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Total Members',
      value: stats.totalMembers,
      change: '+5 this month',
      icon: <Users className="w-6 h-6 text-green-600" />,
      color: 'green',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Total Spending',
      value: formatCurrency(stats.totalSpending),
      change: '+12% vs last month',
      icon: <DollarSign className="w-6 h-6 text-purple-600" />,
      color: 'purple',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      title: 'Recent Expenses',
      value: stats.recentExpenses,
      change: 'Last 7 days',
      icon: <TrendingUp className="w-6 h-6 text-orange-600" />,
      color: 'orange',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    }
  ]

  const additionalStatCards = [
    {
      title: 'Average per Family',
      value: formatCurrency(stats.averageSpendingPerFamily),
      description: 'Monthly average spending per family',
      icon: <Target className="w-6 h-6 text-indigo-600" />,
      bgColor: 'bg-indigo-50'
    },
    {
      title: 'Upcoming Payments',
      value: stats.upcomingPayments,
      description: 'Recurring payments due soon',
      icon: <Calendar className="w-6 h-6 text-yellow-600" />,
      bgColor: 'bg-yellow-50'
    },
    {
      title: 'Overdue Balances',
      value: stats.overdueBalances,
      description: 'Members with overdue balances',
      icon: <AlertCircle className="w-6 h-6 text-red-600" />,
      bgColor: 'bg-red-50'
    }
  ]

  return (
    <div className="space-y-8">
      {/* Main Stats Grid */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Overview Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {mainStatCards.map((card, index) => (
            <div
              key={index}
              className={`bg-white rounded-lg shadow-sm border ${card.borderColor} p-6 hover:shadow-md transition-shadow duration-200`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                  {card.icon}
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">Change</div>
                  <div className="text-sm font-medium text-gray-900">{card.change}</div>
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-600 mb-1">{card.title}</h3>
                <div className="text-2xl font-bold text-gray-900">{card.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Additional Stats */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {additionalStatCards.map((card, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${card.bgColor} rounded-lg flex items-center justify-center`}>
                  {card.icon}
                </div>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">{card.title}</h3>
              <div className="text-2xl font-bold text-gray-900">
                {card.value}
              </div>
              <p className="text-xs text-gray-500 mt-2">{card.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Section */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Spending Analysis</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Spending by Category */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Spending by Category</h4>
              <PieChart className="w-5 h-5 text-gray-400" />
            </div>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Category breakdown coming soon</p>
              </div>
            </div>
          </div>

          {/* Monthly Trends */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-md font-medium text-gray-900">Monthly Spending Trends</h4>
              <Activity className="w-5 h-5 text-gray-400" />
            </div>
            <div className="h-64 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">Monthly trends coming soon</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Spending Families */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Spending Families</h3>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="space-y-4">
            {stats.topSpendingFamilies && stats.topSpendingFamilies.length > 0 ? (
              stats.topSpendingFamilies.map((family, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-blue-600">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{family.name}</p>
                      <p className="text-sm text-gray-500">{formatCurrency(family.amount)}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No spending data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
