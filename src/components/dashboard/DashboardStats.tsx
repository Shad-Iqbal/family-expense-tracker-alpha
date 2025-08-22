'use client'

import { useState, useEffect } from 'react'
import { DollarSign, Users, TrendingUp } from 'lucide-react'

interface DashboardStats {
  totalFamilies: number
  totalMembers: number
  totalSpending: number
  recentExpenses: number
  currency: string
}

interface DashboardStatsProps {
  userId: string
}

export function DashboardStats({ userId }: DashboardStatsProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchDashboardStats()
  }, [userId])

  const fetchDashboardStats = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/dashboard/stats')
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to fetch dashboard stats')
      }
      
      const data = await response.json()
      setStats(data)
    } catch (err) {
      console.error('Dashboard stats error:', err)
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="animate-pulse">
              <div className="h-3 bg-gray-200 rounded w-16 mb-2"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="text-center text-gray-500">
          <p className="text-sm">Failed to load stats</p>
          <button onClick={fetchDashboardStats} className="mt-1 text-blue-600 hover:text-blue-800 text-xs">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (!stats) return null

  const statCards = [
    {
      title: 'Families',
      value: stats.totalFamilies,
      icon: <Users className="w-5 h-5 text-blue-600" />,
      color: 'blue'
    },
    {
      title: 'Members',
      value: stats.totalMembers,
      icon: <Users className="w-5 h-5 text-green-600" />,
      color: 'green'
    },
    {
      title: 'Total Spending',
      value: formatCurrency(stats.totalSpending),
      icon: <DollarSign className="w-5 h-5 text-purple-600" />,
      color: 'purple'
    },
    {
      title: 'Recent Expenses',
      value: stats.recentExpenses,
      icon: <TrendingUp className="w-5 h-5 text-orange-600" />,
      color: 'orange'
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow duration-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 bg-${card.color}-50 rounded-lg flex items-center justify-center`}>
                {card.icon}
              </div>
              <div>
                <h3 className="text-xs font-medium text-gray-600">{card.title}</h3>
                <div className="text-lg font-bold text-gray-900">{card.value}</div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
