'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

const pick = (input, key) =>
  typeof input?.get === 'function' ? input.get(key) : input?.[key]

export async function getFinances(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('finances')
    .select('*')
    .order('transaction_date', { ascending: false })

  if (!showDeleted) {
    query = query.is('deleted_at', null)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function createFinance(input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const amount = Number(pick(input, 'amount'))
  if (!Number.isFinite(amount)) return { error: 'Enter a valid amount.' }

  const { data, error } = await supabase
    .from('finances')
    .insert({
      title: pick(input, 'title'),
      type: pick(input, 'type') || 'expense',
      amount,
      description: pick(input, 'description') || null,
      transaction_date: pick(input, 'transaction_date') || new Date().toISOString().split('T')[0],
      category: pick(input, 'category') || null,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  revalidatePath('/transparency/finances')
  return { success: true, data }
}

export async function updateFinance(id, input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const amount = Number(pick(input, 'amount'))
  if (!Number.isFinite(amount)) return { error: 'Enter a valid amount.' }

  const { error } = await supabase
    .from('finances')
    .update({
      title: pick(input, 'title'),
      type: pick(input, 'type') || 'expense',
      amount,
      description: pick(input, 'description') || null,
      transaction_date: pick(input, 'transaction_date') || new Date().toISOString().split('T')[0],
      category: pick(input, 'category') || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  revalidatePath('/transparency/finances')
  return { success: true }
}

export async function softDeleteFinances(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('finances')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  revalidatePath('/transparency/finances')
  return { success: true }
}

export async function restoreFinances(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('finances')
    .update({ deleted_at: null })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  revalidatePath('/transparency/finances')
  return { success: true }
}
