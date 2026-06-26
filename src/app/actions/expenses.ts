'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addPersonalExpense(
  prevState: any,
  formData: FormData
) {
  const amountStr = formData.get('amount') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as string
  const dateStr = formData.get('date') as string

  if (!amountStr || !description) {
    return { error: 'Please enter a valid amount and description.' }
  }

  const amount = parseFloat(amountStr)

  if (amount <= 0) {
    return { error: 'Amount must be greater than zero.' }
  }

  const supabase = await createClient()

  const {
    data: { user }
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'You must be logged in.' }
  }

  const { error } = await supabase
    .from('personal_expenses')
    .insert({
      user_id: user.id,
      amount,
      description,
      category,
      date: dateStr || new Date().toISOString().split('T')[0],
    })

  if (error) {
    console.log(error)
    return { error: 'Failed to add expense. Please try again.' }
  }

  revalidatePath('/dashboard/expenses')

  return {
    success: 'Expense added successfully!'
  }
}


export async function deletePersonalExpense(id: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('personal_expenses')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: 'Failed to delete expense.' }
  }

  revalidatePath('/dashboard/expenses')

  return {
    success: 'Expense deleted successfully!'
  }
}