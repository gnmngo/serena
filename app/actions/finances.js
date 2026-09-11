'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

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

export async function createFinance(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('finances')
    .insert({
      title: formData.get('title'),
      type: formData.get('type'),
      amount: formData.get('amount'),
      description: formData.get('description'),
      transaction_date: formData.get('transaction_date'),
      category: formData.get('category')
    })
    .select()
    .single()
    
  if (error) return { error: error.message }
  
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  return { success: true, data }
}

export async function updateFinance(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('finances')
    .update({
      title: formData.get('title'),
      type: formData.get('type'),
      amount: formData.get('amount'),
      description: formData.get('description'),
      transaction_date: formData.get('transaction_date'),
      category: formData.get('category'),
      updated_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  return { success: true }
}

export async function softDeleteFinances(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('finances').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  return { success: true }
}

export async function restoreFinances(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('finances').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/finances')
  revalidatePath('/transparency')
  return { success: true }
}
