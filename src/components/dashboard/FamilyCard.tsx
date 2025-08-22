'use client'

import Link from 'next/link'
import { Users, DollarSign, TrendingUp, Calendar, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'

interface FamilyCardProps {
  family: {
    id: string
    name: string
    description?: string
    currency: string
    created_at: string
    member_count?: number
    total_spending?: number
    recent_expense_count?: number
  }
  isAdmin?: boolean
}

export function FamilyCard({ family, isAdmin = false }: FamilyCardProps) {
  const [showMenu, setShowMenu] = useState(false)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: family.currency || 'USD',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {family.name}
            </h3>
            {family.description && (
              <p className="text-sm text-gray-600 mb-2">{family.description}</p>
            )}
            <div className="flex items-center text-xs text-gray-500">
              <Calendar className="w-3 h-3 mr-1" />
              Created {formatDate(family.created_at)}
            </div>
          </div>
          
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <MoreHorizontal className="w-4 h-4 text-gray-500" />
            </button>
            
            {showMenu && (
              <div className="absolute right-0 top-8 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <div className="py-1">
                  <Link
                    href={`/family/${family.id}/settings`}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowMenu(false)}
                  >
                    Settings
                  </Link>
                  {isAdmin && (
                    <Link
                      href={`/family/${family.id}/members`}
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setShowMenu(false)}
                    >
                      Manage Members
                    </Link>
                  )}
                  <Link
                    href={`/family/${family.id}/analytics`}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                    onClick={() => setShowMenu(false)}
                  >
                    Analytics
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg mx-auto mb-2">
              <Users className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">
              {family.member_count || 0}
            </div>
            <div className="text-xs text-gray-500">Members</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center w-8 h-8 bg-green-100 rounded-lg mx-auto mb-2">
              <DollarSign className="w-4 h-4 text-green-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">
              {formatCurrency(family.total_spending || 0)}
            </div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          
          <div className="text-center">
            <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg mx-auto mb-2">
              <TrendingUp className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-lg font-bold text-gray-900">
              {family.recent_expense_count || 0}
            </div>
            <div className="text-xs text-gray-500">Recent</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Link
            href={`/family/${family.id}`}
            className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            View Family
          </Link>
          <Link
            href={`/family/${family.id}/expenses/add`}
            className="bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            Add Expense
          </Link>
        </div>
      </div>
    </div>
  )
}
