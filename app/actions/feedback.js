'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getFeedback() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('feedback')
    .select('id, submitter_name, category, status, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteFeedback(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('feedback').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/feedback')
  return { success: true }
}
