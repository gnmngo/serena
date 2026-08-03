'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getEvents() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('events')
    .select('id, title, location, is_published, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteEvents(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('events').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/events')
  return { success: true }
}
