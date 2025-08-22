'use client'

import { useState, useEffect } from 'react'

interface MemberSpendingProps {
  familyId: string
  startDate: string
  endDate: string
  currency: string
  members: Array<{
    id: string
    user_id: string
    name: string
    role: string
  }>
}

interface MemberSpendingData {
  name: string
  paid: number
  owed: number
  net: number
}

export function MemberSpending({ familyId, startDate, endDate, currency, members }: MemberSpendingProps) {
  const [data, setData] = useState<MemberSpendingData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchMemberSpending()
  }, [familyId, startDate, endDate])

  const fetchMemberSpending = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(
        `/api/families/${familyId}/analytics/members?startDate=${startDate}&endDate=${endDate}`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch member spending data')
      }

      const memberData = await response.json()
      setData(memberData)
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

  const renderBarChart = () => {
    if (data.length === 0) return null

    const maxAmount = Math.max(...data.map(d => Math.max(d.paid, d.owed)))
    const barHeight = 120
    const barWidth = 200 / data.length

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

        {/* Bars */}
        {data.map((member, index) => {
          const x = 20 + index * barWidth + barWidth * 0.1
          const paidHeight = (member.paid / maxAmount) * barHeight
          const owedHeight = (member.owed / maxAmount) * barHeight
          
          return (
            <g key={member.name}>
              {/* Paid bar */}
              <rect
                x={x}
                y={barHeight - paidHeight + 20}
                width={barWidth * 0.35}
                height={paidHeight}
                fill="#10B981"
                rx="2"
              />
              {/* Owed bar */}
              <rect
                x={x + barWidth * 0.4}
                y={barHeight - owedHeight + 20}
                width={barWidth * 0.35}
                height={owedHeight}
                fill="#EF4444"
                rx="2"
              />
            </g>
          )
        })}

        {/* Y-axis labels */}
        {[...Array(4)].map((_, i) => {
          const amount = maxAmount - (i * maxAmount / 3)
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

        {/* Legend */}
        <g transform="translate(20, 160)">
          <rect x="0" y="0" width="8" height="8" fill="#10B981" rx="1" />
          <text x="12" y="7" fontSize="10" fill="#6B7280">Paid</text>
          <rect x="40" y="0" width="8" height="8" fill="#EF4444" rx="1" />
          <text x="52" y="7" fontSize="10" fill="#6B7280">Owed</text>
        </g>
      </svg>
    )
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Member Spending</h3>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Member Spending</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load member spending data</p>
          <button
            onClick={fetchMemberSpending}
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
        <h3 className="text-lg font-medium text-gray-900 mb-4">Member Spending</h3>
        <div className="text-center text-gray-500">
          <p>No spending data found in this period</p>
        </div>
      </div>
    )
  }

  const totalPaid = data.reduce((sum, member) => sum + member.paid, 0)
  const totalOwed = data.reduce((sum, member) => sum + member.owed, 0)

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Member Spending</h3>
      
      {/* Chart */}
      <div className="mb-6">
        {renderBarChart()}
      </div>

      {/* Member Details */}
      <div className="space-y-3">
        {data.map((member, index) => (
          <div key={member.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-blue-600">
                  {member.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="font-medium text-gray-900">{member.name}</div>
                <div className="text-xs text-gray-500">
                  {index === 0 ? 'Top spender' : `#${index + 1} spender`}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">
                {formatCurrency(member.paid)}
              </div>
              <div className="text-xs text-gray-500">
                Paid
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Total Paid:</span>
            <span className="ml-2 font-medium text-gray-900">{formatCurrency(totalPaid)}</span>
          </div>
          <div>
            <span className="text-gray-600">Total Owed:</span>
            <span className="ml-2 font-medium text-gray-900">{formatCurrency(totalOwed)}</span>
          </div>
        </div>
        
        {/* Balance Summary */}
        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Balance Summary</h4>
          <div className="space-y-1">
            {data.map((member) => (
              <div key={member.name} className="flex justify-between text-sm">
                <span className="text-blue-700">{member.name}:</span>
                <span className={`font-medium ${
                  member.net > 0 ? 'text-green-600' : 
                  member.net < 0 ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {member.net > 0 ? '+' : ''}{formatCurrency(member.net)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
