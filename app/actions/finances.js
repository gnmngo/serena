'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getFinances() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('budgets')
    .select('id, title, fiscal_year, total_amount, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteFinances(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('budgets').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/finances')
  return { success: true }
}
