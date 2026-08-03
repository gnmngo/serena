'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getOfficers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('officers')
    .select('id, name, position, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteOfficers(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('officers').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/officers')
  return { success: true }
}
