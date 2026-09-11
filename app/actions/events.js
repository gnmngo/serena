'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getEvents(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('events')
    .select('id, title, description, location, event_date, event_end_date, is_published, created_at')
    .order('created_at', { ascending: false })
    
  if (!showDeleted) {
    query = query.is('deleted_at', null)
  }
  
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function getEventById(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function createEvent(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('events')
    .insert({
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      event_date: formData.get('event_date') || null,
      event_end_date: formData.get('event_end_date') || null,
      is_published: formData.get('is_published') === 'true'
    })
    .select()
    .single()
    
  if (error) return { error: error.message }
  
  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true, data }
}

export async function updateEvent(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('events')
    .update({
      title: formData.get('title'),
      description: formData.get('description'),
      location: formData.get('location'),
      event_date: formData.get('event_date') || null,
      event_end_date: formData.get('event_end_date') || null,
      is_published: formData.get('is_published') === 'true',
      updated_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true }
}

export async function softDeleteEvents(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('events').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/events')
  return { success: true }
}

export async function restoreEvents(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('events').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/events')
  return { success: true }
}
