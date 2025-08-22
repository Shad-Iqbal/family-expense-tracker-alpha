import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types for TypeScript
export interface Database {
  public: {
    Tables: {
      families: {
        Row: {
          id: string
          name: string
          description: string | null
          currency: string
          timezone: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          currency: string
          timezone: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          currency?: string
          timezone?: string
          created_at?: string
          updated_at?: string
        }
      }
      family_members: {
        Row: {
          id: string
          family_id: string
          user_id: string
          role: 'admin' | 'member'
          name: string
          avatar_url: string | null
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          user_id: string
          role?: 'admin' | 'member'
          name: string
          avatar_url?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          user_id?: string
          role?: 'admin' | 'member'
          name?: string
          avatar_url?: string | null
          created_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          family_id: string
          amount: number
          category: string
          description: string
          date: string
          paid_by: string
          budget_id: string | null
          split_type: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data: any
          receipt_url: string | null
          tags: string[]
          is_recurring: boolean
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          amount: number
          category: string
          description: string
          date: string
          paid_by: string
          budget_id?: string | null
          split_type?: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data?: any
          receipt_url?: string | null
          tags?: string[]
          is_recurring?: boolean
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          amount?: number
          category?: string
          description?: string
          date?: string
          paid_by?: string
          budget_id?: string | null
          split_type?: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data?: any
          receipt_url?: string | null
          tags?: string[]
          is_recurring?: boolean
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      budgets: {
        Row: {
          id: string
          family_id: string
          name: string
          amount: number
          category: string
          period: string
          start_date: string
          end_date: string
          description: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          amount: number
          category: string
          period?: string
          start_date: string
          end_date: string
          description?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          amount?: number
          category?: string
          period?: string
          start_date?: string
          end_date?: string
          description?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          family_id: string
          name: string
          color: string
          icon: string | null
          is_default: boolean
          spending_limit: number | null
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          color: string
          icon?: string | null
          is_default?: boolean
          spending_limit?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          color?: string
          icon?: string | null
          is_default?: boolean
          spending_limit?: number | null
          created_at?: string
        }
      }
      expense_splits: {
        Row: {
          id: string
          expense_id: string
          member_id: string
          amount: number
          percentage: number
          created_at: string
        }
        Insert: {
          id?: string
          expense_id: string
          member_id: string
          amount: number
          percentage: number
          created_at?: string
        }
        Update: {
          id?: string
          expense_id?: string
          member_id?: string
          amount?: number
          percentage?: number
          created_at?: string
        }
      }
      recurring_expenses: {
        Row: {
          id: string
          family_id: string
          name: string
          amount: number
          category: string
          description: string | null
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          interval: number
          start_date: string
          end_date: string | null
          next_due_date: string
          is_active: boolean
          split_type: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data: any
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          amount: number
          category: string
          description?: string | null
          frequency: 'daily' | 'weekly' | 'monthly' | 'yearly'
          interval?: number
          start_date: string
          end_date?: string | null
          next_due_date: string
          is_active?: boolean
          split_type?: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data?: any
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          amount?: number
          category?: string
          description?: string | null
          frequency?: 'daily' | 'weekly' | 'monthly' | 'yearly'
          interval?: number
          start_date?: string
          end_date?: string | null
          next_due_date?: string
          is_active?: boolean
          split_type?: 'equal' | 'percentage' | 'fixed' | 'individual'
          split_data?: any
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      expense_tags: {
        Row: {
          id: string
          family_id: string
          name: string
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          family_id: string
          name: string
          color: string
          created_at?: string
        }
        Update: {
          id?: string
          family_id?: string
          name?: string
          color?: string
          created_at?: string
        }
      }
      expense_tag_relations: {
        Row: {
          expense_id: string
          tag_id: string
          created_at: string
        }
        Insert: {
          expense_id: string
          tag_id: string
          created_at?: string
        }
        Update: {
          expense_id?: string
          tag_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
