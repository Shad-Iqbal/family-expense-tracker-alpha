'use client'

import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Users, DollarSign, TrendingUp } from 'lucide-react'

interface EnhancedMemberSpendingProps {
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

export function EnhancedMemberSpending({ familyId, startDate, endDate, currency, members }: EnhancedMemberSpendingProps) {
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
      const response = await fetch(`/api/families/${familyId}/analytics/members?startDate=${startDate}&endDate=${endDate}`)
      if (!response.ok) throw new Error('Failed to fetch member spending data')
      const memberData = await response.json()
      setData(memberData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(amount)
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-medium text-gray-900">{label}</p>
          <p className="text-green-600">Paid: {formatCurrency(payload[0].value)}</p>
          <p className="text-red-600">Owed: {formatCurrency(payload[1].value)}</p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Member Spending</h3>
        <div className="animate-pulse">
          <div className="h-64 bg-gray-200 rounded mb-4"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Member Spending</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load member spending data</p>
          <button onClick={fetchMemberSpending} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Enhanced Member Spending</h3>
        <div className="text-center text-gray-500">
          <p>No spending data found in this period</p>
        </div>
      </div>
    )
  }

  const totalPaid = data.reduce((sum, member) => sum + member.paid, 0)
  const totalOwed = data.reduce((sum, member) => sum + member.owed, 0)
  const topSpender = data[0]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-6">Enhanced Member Spending</h3>
      
      <div className="mb-6">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} tickFormatter={(value) => formatCurrency(value)} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="paid" fill="#10B981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="owed" fill="#EF4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600">Total Paid</p>
              <p className="text-2xl font-bold text-blue-900">{formatCurrency(totalPaid)}</p>
            </div>
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600">Top Spender</p>
              <p className="text-lg font-bold text-green-900">{topSpender?.name}</p>
              <p className="text-sm text-green-700">{formatCurrency(topSpender?.paid || 0)}</p>
            </div>
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-purple-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600">Members</p>
              <p className="text-2xl font-bold text-purple-900">{data.length}</p>
            </div>
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {data.map((member, index) => (
          <div key={member.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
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
              <div className="text-sm font-medium text-gray-900">{formatCurrency(member.paid)}</div>
              <div className="text-xs text-gray-500">Paid</div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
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
  )
}
