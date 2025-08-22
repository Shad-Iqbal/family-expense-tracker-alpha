import { createServerSupabaseClient } from './supabase-client'
import { Database } from './supabase'

type Family = Database['public']['Tables']['families']['Row']
type FamilyInsert = Database['public']['Tables']['families']['Insert']
type FamilyUpdate = Database['public']['Tables']['families']['Update']

type FamilyMember = Database['public']['Tables']['family_members']['Row']
type FamilyMemberInsert = Database['public']['Tables']['family_members']['Insert']

type Expense = Database['public']['Tables']['expenses']['Row']
type ExpenseInsert = Database['public']['Tables']['expenses']['Insert']
type ExpenseUpdate = Database['public']['Tables']['expenses']['Update']

type Category = Database['public']['Tables']['categories']['Row']
type CategoryInsert = Database['public']['Tables']['categories']['Insert']

// Helper function to check if user is member of family
async function isUserMemberOfFamily(userId: string, familyId: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('family_members')
    .select('id')
    .eq('family_id', familyId)
    .eq('user_id', userId)
    .single()

  return !error && !!data
}

// Helper function to check if user is admin of family
async function isUserAdminOfFamily(userId: string, familyId: string): Promise<boolean> {
  const supabase = await createServerSupabaseClient()
  
  const { data, error } = await supabase
    .from('family_members')
    .select('id')
    .eq('family_id', familyId)
    .eq('user_id', userId)
    .eq('role', 'admin')
    .single()

  return !error && !!data
}

// Family operations
export async function createFamily(data: Omit<FamilyInsert, 'id' | 'created_at' | 'updated_at'>) {
  const supabase = await createServerSupabaseClient()
  
  const { data: family, error } = await supabase
    .from('families')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return family
}

export async function getFamiliesByUserId(userId: string) {
  const supabase = await createServerSupabaseClient()
  
  const { data: families, error } = await supabase
    .from('families')
    .select(`
      *,
      family_members!inner(user_id)
    `)
    .eq('family_members.user_id', userId)

  if (error) throw error
  return families
}

export async function getFamilyById(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: family, error } = await supabase
    .from('families')
    .select('*')
    .eq('id', familyId)
    .single()

  if (error) throw error
  return family
}

export async function updateFamily(familyId: string, data: FamilyUpdate, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is admin of this family
  const isAdmin = await isUserAdminOfFamily(userId, familyId)
  if (!isAdmin) {
    throw new Error('Access denied: Only admins can update family settings')
  }
  
  const { data: family, error } = await supabase
    .from('families')
    .update(data)
    .eq('id', familyId)
    .select()
    .single()

  if (error) throw error
  return family
}

export async function deleteFamily(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is admin of this family
  const isAdmin = await isUserAdminOfFamily(userId, familyId)
  if (!isAdmin) {
    throw new Error('Access denied: You must be an admin to delete this family')
  }
  
  // Start a transaction to delete all related data
  const { error: familyMembersError } = await supabase
    .from('family_members')
    .delete()
    .eq('family_id', familyId)

  if (familyMembersError) throw familyMembersError

  const { error: expensesError } = await supabase
    .from('expenses')
    .delete()
    .eq('family_id', familyId)

  if (expensesError) throw expensesError

  const { error: recurringExpensesError } = await supabase
    .from('recurring_expenses')
    .delete()
    .eq('family_id', familyId)

  if (recurringExpensesError) throw recurringExpensesError

  const { error: expenseTagsError } = await supabase
    .from('expense_tags')
    .delete()
    .eq('family_id', familyId)

  if (expenseTagsError) throw expenseTagsError

  const { error: categoriesError } = await supabase
    .from('categories')
    .delete()
    .eq('family_id', familyId)

  if (categoriesError) throw categoriesError

  const { error: budgetsError } = await supabase
    .from('budgets')
    .delete()
    .eq('family_id', familyId)

  if (budgetsError) throw budgetsError

  // Finally, delete the family
  const { error: familyError } = await supabase
    .from('families')
    .delete()
    .eq('id', familyId)

  if (familyError) throw familyError

  return { success: true, message: 'Family deleted successfully' }
}

// Family member operations
export async function addFamilyMember(data: Omit<FamilyMemberInsert, 'id' | 'created_at'>) {
  const supabase = await createServerSupabaseClient()
  
  const { data: member, error } = await supabase
    .from('family_members')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return member
}

export async function getFamilyMembers(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: members, error } = await supabase
    .from('family_members')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return members
}

export async function updateFamilyMember(memberId: string, data: Partial<FamilyMember>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the family ID for this member
  const { data: member, error: memberError } = await supabase
    .from('family_members')
    .select('family_id')
    .eq('id', memberId)
    .single()

  if (memberError) throw memberError
  
  // Check if user is admin of this family
  const isAdmin = await isUserAdminOfFamily(userId, member.family_id)
  if (!isAdmin) {
    throw new Error('Access denied: Only admins can update family members')
  }
  
  const { data: updatedMember, error } = await supabase
    .from('family_members')
    .update(data)
    .eq('id', memberId)
    .select()
    .single()

  if (error) throw error
  return updatedMember
}

export async function removeFamilyMember(memberId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the family ID for this member
  const { data: member, error: memberError } = await supabase
    .from('family_members')
    .select('family_id')
    .eq('id', memberId)
    .single()

  if (memberError) throw memberError
  
  // Check if user is admin of this family
  const isAdmin = await isUserAdminOfFamily(userId, member.family_id)
  if (!isAdmin) {
    throw new Error('Access denied: Only admins can remove family members')
  }
  
  const { error } = await supabase
    .from('family_members')
    .delete()
    .eq('id', memberId)

  if (error) throw error
}

// Expense operations
export async function createExpense(data: Omit<ExpenseInsert, 'id' | 'created_at' | 'updated_at'>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, data.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Create the expense
  const { data: expense, error } = await supabase
    .from('expenses')
    .insert(data)
    .select()
    .single()

  if (error) throw error

  // TODO: Calculate and store expense splits when database functions are available
  // For now, we'll just return the expense without calculating splits
  // The split data is stored in the expense record itself

  return expense
}

export async function getExpensesByFamily(familyId: string, userId: string, options?: {
  limit?: number
  offset?: number
  category?: string
  startDate?: string
  endDate?: string
}) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('family_id', familyId)
    .order('date', { ascending: false })

  if (options?.category) {
    query = query.eq('category', options.category)
  }

  if (options?.startDate) {
    query = query.gte('date', options.startDate)
  }

  if (options?.endDate) {
    query = query.lte('date', options.endDate)
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit || 10) - 1)
  }

  const { data: expenses, error } = await query

  if (error) throw error
  return expenses
}

export async function getExpenseById(expenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  const { data: expense, error } = await supabase
    .from('expenses')
    .select('*')
    .eq('id', expenseId)
    .single()

  if (error) throw error
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  return expense
}

export async function updateExpense(expenseId: string, data: ExpenseUpdate, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check ownership and family membership
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id, created_by')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Check if user created this expense
  if (expense.created_by !== userId) {
    throw new Error('Access denied: You can only update expenses you created')
  }
  
  const { data: updatedExpense, error } = await supabase
    .from('expenses')
    .update(data)
    .eq('id', expenseId)
    .select()
    .single()

  if (error) throw error
  return updatedExpense
}

export async function deleteExpense(expenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check ownership and family membership
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id, created_by')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Check if user created this expense
  if (expense.created_by !== userId) {
    throw new Error('Access denied: You can only delete expenses you created')
  }
  
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', expenseId)

  if (error) throw error
}

// Expense split operations
export async function getExpenseSplits(expenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check family membership and get split data
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id, split_type, split_data')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Get family members
  const { data: members, error: membersError } = await supabase
    .from('family_members')
    .select('id, name, user_id')
    .eq('family_id', expense.family_id)
    .order('name')

  if (membersError) throw membersError

  // Calculate splits based on split data
  const splits = []
  const totalAmount = expense.split_data?.amount || 0

  if (expense.split_type === 'equal') {
    const equalAmount = totalAmount / members.length
    const equalPercentage = 100 / members.length
    
    for (const member of members) {
      splits.push({
        member_id: member.id,
        member_name: member.name,
        user_id: member.user_id,
        amount: equalAmount,
        percentage: equalPercentage
      })
    }
  } else if (expense.split_data?.data) {
    for (const member of members) {
      const memberData = expense.split_data.data[member.user_id]
      if (memberData !== undefined) {
        let amount = 0
        let percentage = 0
        
        if (expense.split_type === 'percentage') {
          percentage = parseFloat(memberData) || 0
          amount = (totalAmount * percentage) / 100
        } else if (expense.split_type === 'fixed' || expense.split_type === 'individual') {
          amount = parseFloat(memberData) || 0
          percentage = totalAmount > 0 ? (amount / totalAmount) * 100 : 0
        }
        
        splits.push({
          member_id: member.id,
          member_name: member.name,
          user_id: member.user_id,
          amount,
          percentage
        })
      }
    }
  }

  return splits
}

export async function getMemberBalance(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Get expenses paid by this member
  const { data: paidExpenses, error: paidError } = await supabase
    .from('expenses')
    .select('amount')
    .eq('family_id', familyId)
    .eq('paid_by', userId)

  if (paidError) throw paidError

  // Get expenses owed by this member (simplified calculation)
  const { data: allExpenses, error: allExpensesError } = await supabase
    .from('expenses')
    .select('amount, split_type, split_data')
    .eq('family_id', familyId)

  if (allExpensesError) throw allExpensesError

  let totalPaid = 0
  let totalOwed = 0

  // Calculate total paid
  for (const expense of paidExpenses) {
    totalPaid += Number(expense.amount)
  }

  // Calculate total owed (simplified - assumes equal split for now)
  for (const expense of allExpenses) {
    if (expense.split_type === 'equal') {
      // For equal splits, calculate based on member count
      // This is a simplified calculation
      totalOwed += Number(expense.amount) / 2 // Assuming 2 members for now
    }
  }

  return {
    total_paid: totalPaid,
    total_owed: totalOwed,
    balance: totalPaid - totalOwed
  }
}

export async function getFamilyBalanceSummary(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Get all family members
  const { data: members, error: membersError } = await supabase
    .from('family_members')
    .select('name, user_id')
    .eq('family_id', familyId)
    .order('name')

  if (membersError) throw membersError

  // Get all expenses for this family
  const { data: expenses, error: expensesError } = await supabase
    .from('expenses')
    .select('amount, paid_by, split_type, split_data')
    .eq('family_id', familyId)

  if (expensesError) throw expensesError

  // Calculate balance for each member
  const summary = []
  
  for (const member of members) {
    let totalPaid = 0
    let totalOwed = 0

    // Calculate total paid by this member
    for (const expense of expenses) {
      if (expense.paid_by === member.user_id) {
        totalPaid += Number(expense.amount)
      }
    }

    // Calculate total owed by this member (simplified)
    for (const expense of expenses) {
      if (expense.split_type === 'equal') {
        totalOwed += Number(expense.amount) / members.length
      }
    }

    summary.push({
      member_name: member.name,
      user_id: member.user_id,
      total_paid: totalPaid,
      total_owed: totalOwed,
      balance: totalPaid - totalOwed
    })
  }

  return summary
}

// Recurring expense operations
export async function createRecurringExpense(data: Omit<Database['public']['Tables']['recurring_expenses']['Insert'], 'id' | 'created_at' | 'updated_at'>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, data.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: recurringExpense, error } = await supabase
    .from('recurring_expenses')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return recurringExpense
}

export async function getRecurringExpenses(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: recurringExpenses, error } = await supabase
    .from('recurring_expenses')
    .select('*')
    .eq('family_id', familyId)
    .eq('is_active', true)
    .order('next_due_date', { ascending: true })

  if (error) throw error
  return recurringExpenses
}

export async function updateRecurringExpense(recurringExpenseId: string, data: Partial<Database['public']['Tables']['recurring_expenses']['Update']>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the recurring expense to check ownership
  const { data: recurringExpense, error: expenseError } = await supabase
    .from('recurring_expenses')
    .select('family_id, created_by')
    .eq('id', recurringExpenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, recurringExpense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Check if user created this recurring expense
  if (recurringExpense.created_by !== userId) {
    throw new Error('Access denied: You can only update recurring expenses you created')
  }
  
  const { data: updatedRecurringExpense, error } = await supabase
    .from('recurring_expenses')
    .update(data)
    .eq('id', recurringExpenseId)
    .select()
    .single()

  if (error) throw error
  return updatedRecurringExpense
}

export async function deleteRecurringExpense(recurringExpenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the recurring expense to check ownership
  const { data: recurringExpense, error: expenseError } = await supabase
    .from('recurring_expenses')
    .select('family_id, created_by')
    .eq('id', recurringExpenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, recurringExpense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Check if user created this recurring expense
  if (recurringExpense.created_by !== userId) {
    throw new Error('Access denied: You can only delete recurring expenses you created')
  }
  
  const { error } = await supabase
    .from('recurring_expenses')
    .delete()
    .eq('id', recurringExpenseId)

  if (error) throw error
}

// Tag operations
export async function getExpenseTags(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: tags, error } = await supabase
    .from('expense_tags')
    .select('*')
    .eq('family_id', familyId)
    .order('name', { ascending: true })

  if (error) throw error
  return tags
}

export async function createExpenseTag(data: Omit<Database['public']['Tables']['expense_tags']['Insert'], 'id' | 'created_at'>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, data.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: tag, error } = await supabase
    .from('expense_tags')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return tag
}

export async function updateExpenseTags(expenseId: string, tagIds: string[], userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check family membership
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  // Delete existing tag relations
  const { error: deleteError } = await supabase
    .from('expense_tag_relations')
    .delete()
    .eq('expense_id', expenseId)

  if (deleteError) throw deleteError

  // Insert new tag relations
  if (tagIds.length > 0) {
    const tagRelations = tagIds.map(tagId => ({
      expense_id: expenseId,
      tag_id: tagId
    }))

    const { error: insertError } = await supabase
      .from('expense_tag_relations')
      .insert(tagRelations)

    if (insertError) throw insertError
  }
}

// Receipt upload operations
export async function uploadReceipt(file: File, expenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check family membership
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  // Generate unique filename
  const fileExt = file.name.split('.').pop()
  const fileName = `${expenseId}-${Date.now()}.${fileExt}`

  // Upload file to storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('receipts')
    .upload(fileName, file)

  if (uploadError) throw uploadError

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('receipts')
    .getPublicUrl(fileName)

  // Update expense with receipt URL
  const { error: updateError } = await supabase
    .from('expenses')
    .update({ receipt_url: urlData.publicUrl })
    .eq('id', expenseId)

  if (updateError) throw updateError

  return urlData.publicUrl
}

export async function deleteReceipt(expenseId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the expense to check family membership and receipt URL
  const { data: expense, error: expenseError } = await supabase
    .from('expenses')
    .select('family_id, receipt_url')
    .eq('id', expenseId)
    .single()

  if (expenseError) throw expenseError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, expense.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  if (expense.receipt_url) {
    // Extract filename from URL
    const fileName = expense.receipt_url.split('/').pop()
    
    if (fileName) {
      // Delete file from storage
      const { error: deleteError } = await supabase.storage
        .from('receipts')
        .remove([fileName])

      if (deleteError) throw deleteError
    }
  }

  // Update expense to remove receipt URL
  const { error: updateError } = await supabase
    .from('expenses')
    .update({ receipt_url: null })
    .eq('id', expenseId)

  if (updateError) throw updateError
}

// Analytics functions
export async function getSpendingOverview(familyId: string, userId: string, options: { startDate: string; endDate: string }) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  // Get total spending
  const { data: totalSpending, error: totalError } = await supabase
    .from('expenses')
    .select('amount')
    .eq('family_id', familyId)
    .gte('date', options.startDate)
    .lte('date', options.endDate)

  if (totalError) throw totalError

  // Get expense count
  const { count: expenseCount, error: countError } = await supabase
    .from('expenses')
    .select('*', { count: 'exact', head: true })
    .eq('family_id', familyId)
    .gte('date', options.startDate)
    .lte('date', options.endDate)

  if (countError) throw countError

  // Get average spending per day
  const startDate = new Date(options.startDate)
  const endDate = new Date(options.endDate)
  const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  
  const totalAmount = totalSpending?.reduce((sum, expense) => sum + Number(expense.amount), 0) || 0
  const averagePerDay = daysDiff > 0 ? totalAmount / daysDiff : 0

  // Get previous period comparison
  const periodDays = daysDiff
  const previousStartDate = new Date(startDate)
  previousStartDate.setDate(previousStartDate.getDate() - periodDays)
  const previousEndDate = new Date(startDate)
  previousEndDate.setDate(previousEndDate.getDate() - 1)

  const { data: previousSpending, error: previousError } = await supabase
    .from('expenses')
    .select('amount')
    .eq('family_id', familyId)
    .gte('date', previousStartDate.toISOString().split('T')[0])
    .lte('date', previousEndDate.toISOString().split('T')[0])

  if (previousError) throw previousError

  const previousAmount = previousSpending?.reduce((sum, expense) => sum + Number(expense.amount), 0) || 0
  const percentageChange = previousAmount > 0 ? ((totalAmount - previousAmount) / previousAmount) * 100 : 0

  return {
    totalSpending: totalAmount,
    expenseCount: expenseCount || 0,
    averagePerDay,
    percentageChange,
    periodDays,
    previousPeriodSpending: previousAmount
  }
}

export async function getCategoryBreakdown(familyId: string, userId: string, options: { startDate: string; endDate: string }) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  const { data: breakdown, error } = await supabase
    .from('expenses')
    .select('category, amount')
    .eq('family_id', familyId)
    .gte('date', options.startDate)
    .lte('date', options.endDate)

  if (error) throw error

  // Group by category
  const categoryMap = new Map<string, number>()
  breakdown?.forEach(expense => {
    const current = categoryMap.get(expense.category) || 0
    categoryMap.set(expense.category, current + Number(expense.amount))
  })

  const total = Array.from(categoryMap.values()).reduce((sum, amount) => sum + amount, 0)

  return Array.from(categoryMap.entries()).map(([category, amount]) => ({
    category,
    amount,
    percentage: total > 0 ? (amount / total) * 100 : 0
  })).sort((a, b) => b.amount - a.amount)
}

export async function getSpendingTrends(familyId: string, userId: string, options: { startDate: string; endDate: string; groupBy: 'day' | 'week' | 'month' }) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  const { data: expenses, error } = await supabase
    .from('expenses')
    .select('amount, date')
    .eq('family_id', familyId)
    .gte('date', options.startDate)
    .lte('date', options.endDate)
    .order('date', { ascending: true })

  if (error) throw error

  // Group expenses by time period
  const trends = new Map<string, number>()
  
  expenses?.forEach(expense => {
    let key: string
    const date = new Date(expense.date)
    
    switch (options.groupBy) {
      case 'day':
        key = date.toISOString().split('T')[0]
        break
      case 'week':
        const weekStart = new Date(date)
        weekStart.setDate(date.getDate() - date.getDay())
        key = weekStart.toISOString().split('T')[0]
        break
      case 'month':
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        break
      default:
        key = date.toISOString().split('T')[0]
    }
    
    const current = trends.get(key) || 0
    trends.set(key, current + Number(expense.amount))
  })

  return Array.from(trends.entries()).map(([period, amount]) => ({
    period,
    amount
  })).sort((a, b) => a.period.localeCompare(b.period))
}

export async function getMemberSpending(familyId: string, userId: string, options: { startDate: string; endDate: string }) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }

  // Get all expenses in the period
  const { data: expenses, error: expensesError } = await supabase
    .from('expenses')
    .select('amount, paid_by, split_type, split_data')
    .eq('family_id', familyId)
    .gte('date', options.startDate)
    .lte('date', options.endDate)

  if (expensesError) throw expensesError

  // Get family members
  const { data: members, error: membersError } = await supabase
    .from('family_members')
    .select('user_id, name')
    .eq('family_id', familyId)

  if (membersError) throw membersError

  // Calculate spending for each member
  const memberSpending = new Map<string, { name: string; paid: number; owed: number; net: number }>()
  
  // Initialize member data
  members?.forEach(member => {
    memberSpending.set(member.user_id, {
      name: member.name,
      paid: 0,
      owed: 0,
      net: 0
    })
  })

  // Calculate paid amounts
  expenses?.forEach(expense => {
    const member = memberSpending.get(expense.paid_by)
    if (member) {
      member.paid += Number(expense.amount)
    }
  })

  // Calculate owed amounts (simplified - assumes equal split)
  expenses?.forEach(expense => {
    const memberCount = members?.length || 1
    const equalShare = Number(expense.amount) / memberCount
    
    members?.forEach(member => {
      const memberData = memberSpending.get(member.user_id)
      if (memberData) {
        memberData.owed += equalShare
      }
    })
  })

  // Calculate net amounts
  memberSpending.forEach(member => {
    member.net = member.paid - member.owed
  })

  return Array.from(memberSpending.values()).sort((a, b) => b.paid - a.paid)
}

// Category operations
export async function getCategoriesByFamily(familyId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*')
    .eq('family_id', familyId)
    .order('is_default', { ascending: false })
    .order('name', { ascending: true })

  if (error) throw error
  return categories
}

export async function createCategory(data: Omit<CategoryInsert, 'id' | 'created_at'>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, data.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: category, error } = await supabase
    .from('categories')
    .insert(data)
    .select()
    .single()

  if (error) throw error
  return category
}

export async function updateCategory(categoryId: string, data: Partial<Category>, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the family ID for this category
  const { data: category, error: categoryError } = await supabase
    .from('categories')
    .select('family_id')
    .eq('id', categoryId)
    .single()

  if (categoryError) throw categoryError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, category.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { data: updatedCategory, error } = await supabase
    .from('categories')
    .update(data)
    .eq('id', categoryId)
    .select()
    .single()

  if (error) throw error
  return updatedCategory
}

export async function deleteCategory(categoryId: string, userId: string) {
  const supabase = await createServerSupabaseClient()
  
  // Get the family ID for this category
  const { data: category, error: categoryError } = await supabase
    .from('categories')
    .select('family_id')
    .eq('id', categoryId)
    .single()

  if (categoryError) throw categoryError
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, category.family_id)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)

  if (error) throw error
}

// Analytics and reporting
export async function getExpenseStats(familyId: string, userId: string, startDate?: string, endDate?: string) {
  const supabase = await createServerSupabaseClient()
  
  // Check if user is member of this family
  const isMember = await isUserMemberOfFamily(userId, familyId)
  if (!isMember) {
    throw new Error('Access denied: You are not a member of this family')
  }
  
  let query = supabase
    .from('expenses')
    .select('amount, category, date')
    .eq('family_id', familyId)

  if (startDate) {
    query = query.gte('date', startDate)
  }

  if (endDate) {
    query = query.lte('date', endDate)
  }

  const { data: expenses, error } = await query

  if (error) throw error

  // Calculate statistics
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
  const byCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + Number(expense.amount)
    return acc
  }, {} as Record<string, number>)

  return {
    total,
    byCategory,
    count: expenses.length,
    expenses
  }
}
