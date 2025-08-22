'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Plus, Users, BarChart3, Settings, Receipt, Target, Calendar, DollarSign } from 'lucide-react'
import { QuickExpenseForm } from './QuickExpenseForm'

interface QuickAction {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  color: string
  bgColor: string
  onClick?: () => void
}

interface QuickActionsProps {
  hasFamilies: boolean
}

export function QuickActions({ hasFamilies }: QuickActionsProps) {
  const [showQuickExpense, setShowQuickExpense] = useState(false)

  const quickActions: QuickAction[] = [
    {
      title: 'Create Family',
      description: 'Start a new family group',
      icon: <Plus className="w-5 h-5" />,
      href: '/family/create',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 hover:bg-blue-200'
    },
    {
      title: 'Join Family',
      description: 'Join with invitation code',
      icon: <Users className="w-5 h-5" />,
      href: '/family/join',
      color: 'text-green-600',
      bgColor: 'bg-green-100 hover:bg-green-200'
    },
    {
      title: 'Add Expense',
      description: 'Record a new expense',
      icon: <Receipt className="w-5 h-5" />,
      href: '#',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 hover:bg-purple-200',
      onClick: hasFamilies ? () => setShowQuickExpense(true) : undefined
    },
    {
      title: 'View Analytics',
      description: 'See spending insights',
      icon: <BarChart3 className="w-5 h-5" />,
      href: hasFamilies ? '/dashboard/analytics' : '/family/create',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100 hover:bg-orange-200'
    },
    {
      title: 'Set Budget',
      description: 'Create spending limits',
      icon: <Target className="w-5 h-5" />,
      href: hasFamilies ? '/dashboard/budgets' : '/family/create',
      color: 'text-red-600',
      bgColor: 'bg-red-100 hover:bg-red-200'
    },
    {
      title: 'Schedule Payment',
      description: 'Set up recurring expenses',
      icon: <Calendar className="w-5 h-5" />,
      href: hasFamilies ? '/dashboard/recurring' : '/family/create',
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-100 hover:bg-indigo-200'
    }
  ]

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {quickActions.map((action, index) => (
          action.onClick ? (
            <div
              key={index}
              className={`p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200 group ${action.bgColor} cursor-pointer`}
              onClick={action.onClick}
            >
              <div className="flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${action.bgColor} group-hover:scale-110 transition-transform`}>
                  <div className={action.color}>
                    {action.icon}
                  </div>
                </div>
                <h4 className="text-sm font-medium text-gray-900 mb-1">
                  {action.title}
                </h4>
                <p className="text-xs text-gray-600">
                  {action.description}
                </p>
              </div>
            </div>
          ) : (
            <Link
              key={index}
              href={action.href}
              className={`p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all duration-200 group ${action.bgColor}`}
            >
              <div className="flex flex-col items-center text-center">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${action.bgColor} group-hover:scale-110 transition-transform`}>
                  <div className={action.color}>
                    {action.icon}
                  </div>
                </div>
                <h4 className="text-sm font-medium text-gray-900 mb-1">
                  {action.title}
                </h4>
                <p className="text-xs text-gray-600">
                  {action.description}
                </p>
              </div>
            </Link>
          )
        ))}
      </div>
      
      {showQuickExpense && (
        <QuickExpenseForm onClose={() => setShowQuickExpense(false)} />
      )}
      
      {!hasFamilies && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-start space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">
                Get Started
              </p>
              <p className="text-xs text-blue-700">
                Create or join a family to start tracking expenses together
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
