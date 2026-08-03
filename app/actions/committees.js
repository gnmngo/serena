'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getCommittees() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('committees')
    .select('id, name, description, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteCommittees(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('committees').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/committees')
  return { success: true }
}
