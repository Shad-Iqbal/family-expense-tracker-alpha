'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { DollarSign, Users, Plus, TrendingUp, Calendar, User } from 'lucide-react'

interface RecentActivity {
  id: string
  type: 'expense' | 'member_joined' | 'family_created'
  title: string
  description: string
  amount?: number
  currency?: string
  family_name: string
  family_id: string
  created_at: string
  user_name?: string
}

interface RecentActivitiesProps {
  userId: string
}

export function RecentActivities({ userId }: RecentActivitiesProps) {
  const [activities, setActivities] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecentActivities()
  }, [userId])

  const fetchRecentActivities = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/dashboard/recent-activities')
      if (!response.ok) throw new Error('Failed to fetch recent activities')
      
      const data = await response.json()
      setActivities(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 48) return 'Yesterday'
    
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    })
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'expense':
        return <DollarSign className="w-4 h-4 text-green-600" />
      case 'member_joined':
        return <Users className="w-4 h-4 text-blue-600" />
      case 'family_created':
        return <Plus className="w-4 h-4 text-purple-600" />
      default:
        return <TrendingUp className="w-4 h-4 text-gray-600" />
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'expense':
        return 'bg-green-50 border-green-200'
      case 'member_joined':
        return 'bg-blue-50 border-blue-200'
      case 'family_created':
        return 'bg-purple-50 border-purple-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activities</h3>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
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
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activities</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load recent activities</p>
          <button onClick={fetchRecentActivities} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activities</h3>
        <div className="text-center text-gray-500 py-8">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No recent activities</p>
          <p className="text-sm">Start by adding expenses or joining families</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">Recent Activities</h3>
        <Link
          href="/dashboard/activities"
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          View all
        </Link>
      </div>
      
      <div className="space-y-3">
        {activities.slice(0, 8).map((activity) => (
          <div
            key={activity.id}
            className={`p-3 rounded-lg border ${getActivityColor(activity.type)} hover:shadow-sm transition-shadow`}
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border">
                  {getActivityIcon(activity.type)}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {activity.title}
                  </p>
                  <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                    {formatDate(activity.created_at)}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 mt-1">
                  {activity.description}
                </p>
                
                <div className="flex items-center justify-between mt-2">
                  <Link
                    href={`/family/${activity.family_id}`}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    {activity.family_name}
                  </Link>
                  
                  {activity.amount && activity.currency && (
                    <span className="text-sm font-medium text-gray-900">
                      {formatCurrency(activity.amount, activity.currency)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {activities.length > 8 && (
        <div className="mt-4 text-center">
          <Link
            href="/dashboard/activities"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            View {activities.length - 8} more activities
          </Link>
        </div>
      )}
    </div>
  )
}
