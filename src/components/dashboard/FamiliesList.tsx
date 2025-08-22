'use client'

import { useState, useEffect } from 'react'
import { FamilyCard } from './FamilyCard'
import { Plus, Search, Filter } from 'lucide-react'
import Link from 'next/link'

interface Family {
  id: string
  name: string
  description?: string
  currency: string
  created_at: string
  member_count: number
  total_spending: number
  recent_expense_count: number
  is_admin: boolean
}

interface FamiliesListProps {
  userId: string
}

export function FamiliesList({ userId }: FamiliesListProps) {
  const [families, setFamilies] = useState<Family[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'recent' | 'name' | 'spending'>('recent')

  useEffect(() => {
    fetchFamilies()
  }, [userId])

  const fetchFamilies = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/dashboard/families')
      if (!response.ok) throw new Error('Failed to fetch families')
      
      const data = await response.json()
      setFamilies(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const filteredAndSortedFamilies = families
    .filter(family => 
      family.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      family.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'spending':
          return b.total_spending - a.total_spending
        case 'recent':
        default:
          if (a.recent_expense_count !== b.recent_expense_count) {
            return b.recent_expense_count - a.recent_expense_count
          }
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Your Families</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Your Families</h3>
        <div className="text-center text-gray-500">
          <p>Failed to load families</p>
          <button onClick={fetchFamilies} className="mt-2 text-blue-600 hover:text-blue-800">
            Try again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-gray-900">Your Families</h3>
        <Link
          href="/family/create"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Create Family</span>
        </Link>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search families..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'recent' | 'name' | 'spending')}
            className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
          >
            <option value="recent">Most Recent</option>
            <option value="name">Name A-Z</option>
            <option value="spending">Highest Spending</option>
          </select>
        </div>
      </div>

      {families.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Plus className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-medium text-gray-900 mb-2">No families yet</h4>
          <p className="text-gray-600 mb-6">Create your first family to start tracking expenses together</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/family/create"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              Create Family
            </Link>
            <Link
              href="/family/join"
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Join Family
            </Link>
          </div>
        </div>
      ) : filteredAndSortedFamilies.length === 0 ? (
        <div className="text-center py-8">
          <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-gray-500">No families match your search</p>
          <button
            onClick={() => setSearchTerm('')}
            className="mt-2 text-blue-600 hover:text-blue-800"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAndSortedFamilies.map((family) => (
            <FamilyCard
              key={family.id}
              family={family}
              isAdmin={family.is_admin}
            />
          ))}
        </div>
      )}

      {families.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-500">
            <span>{filteredAndSortedFamilies.length} of {families.length} families</span>
            <Link
              href="/dashboard/families"
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              View all families
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
