'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface FamilyStatsProps {
  familyId: string
}

interface Stats {
  totalExpenses: number
  totalAmount: number
  memberCount: number
  recentExpenses: number
}

interface BalanceSummary {
  member_name: string
  user_id: string
  total_paid: number
  total_owed: number
  balance: number
}

export function FamilyStats({ familyId }: FamilyStatsProps) {
  const [stats, setStats] = useState<Stats | null>(null)
  const [balanceSummary, setBalanceSummary] = useState<BalanceSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsResponse, balanceResponse] = await Promise.all([
          fetch(`/api/families/${familyId}/stats`),
          fetch(`/api/families/${familyId}/balance`)
        ])
        
        if (statsResponse.ok) {
          const statsData = await statsResponse.json()
          setStats(statsData)
        }
        
        if (balanceResponse.ok) {
          const balanceData = await balanceResponse.json()
          setBalanceSummary(balanceData)
        }
      } catch (error) {
        console.error('Error fetching family data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [familyId])

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  if (!stats) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <p className="text-gray-500 text-center">Unable to load statistics</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Family Overview
      </h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-blue-600">Total Expenses</p>
              <p className="text-2xl font-bold text-blue-900">{stats.totalExpenses}</p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-green-600">Total Amount</p>
              <p className="text-2xl font-bold text-green-900">${stats.totalAmount.toFixed(2)}</p>
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-purple-600">Members</p>
              <p className="text-2xl font-bold text-purple-900">{stats.memberCount}</p>
            </div>
          </div>
        </div>

        <div className="bg-orange-50 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
              <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-orange-600">This Month</p>
              <p className="text-2xl font-bold text-orange-900">{stats.recentExpenses}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Balance Summary */}
      {balanceSummary.length > 0 && (
        <div className="mt-6">
          <h4 className="text-md font-medium text-gray-900 mb-3">Member Balances</h4>
          <div className="space-y-2">
            {balanceSummary.map((member) => (
              <div key={member.user_id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-900">{member.member_name}</span>
                <div className="text-right">
                  <div className="text-sm text-gray-600">
                    Paid: ${member.total_paid.toFixed(2)} | Owed: ${member.total_owed.toFixed(2)}
                  </div>
                  <div className={`text-sm font-medium ${
                    member.balance > 0 ? 'text-green-600' : 
                    member.balance < 0 ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {member.balance > 0 ? '+' : ''}${member.balance.toFixed(2)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex space-x-3 mt-6">
        <Link
          href={`/family/${familyId}/expenses/add`}
          className="flex-1 btn-primary text-center"
        >
          Add Expense
        </Link>
        <Link
          href={`/family/${familyId}/expenses`}
          className="flex-1 btn-secondary text-center"
        >
          View All
        </Link>
      </div>
    </div>
  )
}
