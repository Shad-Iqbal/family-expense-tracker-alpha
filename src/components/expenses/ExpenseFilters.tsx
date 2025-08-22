'use client'

import { useState } from 'react'
import Link from 'next/link'

interface ExpenseFiltersProps {
  searchParams: Record<string, string>
  buildFilterUrl: (params: Record<string, string>) => string
  categories: string[]
}

export function ExpenseFilters({ searchParams, buildFilterUrl, categories }: ExpenseFiltersProps) {
  const [localFilters, setLocalFilters] = useState({
    category: searchParams.category || '',
    startDate: searchParams.startDate || '',
    endDate: searchParams.endDate || '',
  })

  const handleFilterChange = (key: string, value: string) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }))
  }

  const applyFilters = () => {
    const url = buildFilterUrl(localFilters)
    window.location.href = url
  }

  const clearFilters = () => {
    const url = buildFilterUrl({
      category: '',
      startDate: '',
      endDate: '',
    })
    window.location.href = url
  }

  return (
    <div className="mt-6 pt-6 border-t border-gray-200">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Category Filter */}
        <div>
          <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            id="category-filter"
            value={localFilters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="input-field"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Start Date Filter */}
        <div>
          <label htmlFor="start-date-filter" className="block text-sm font-medium text-gray-700 mb-2">
            Start Date
          </label>
          <input
            type="date"
            id="start-date-filter"
            value={localFilters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="input-field"
          />
        </div>

        {/* End Date Filter */}
        <div>
          <label htmlFor="end-date-filter" className="block text-sm font-medium text-gray-700 mb-2">
            End Date
          </label>
          <input
            type="date"
            id="end-date-filter"
            value={localFilters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      {/* Filter Actions */}
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={applyFilters}
            className="btn-primary"
          >
            Apply Filters
          </button>
          
          <button
            onClick={clearFilters}
            className="btn-secondary"
          >
            Clear All
          </button>
        </div>

        {/* Quick Date Filters */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Quick filters:</span>
          <Link
            href={buildFilterUrl({
              startDate: new Date(new Date().setDate(new Date().getDate() - 7)).toISOString().split('T')[0],
              endDate: new Date().toISOString().split('T')[0],
            })}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Last 7 days
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href={buildFilterUrl({
              startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
              endDate: new Date().toISOString().split('T')[0],
            })}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            This month
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href={buildFilterUrl({
              startDate: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0],
              endDate: new Date().toISOString().split('T')[0],
            })}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            This year
          </Link>
        </div>
      </div>
    </div>
  )
}
