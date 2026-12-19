'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

const pick = (input, key) =>
  typeof input?.get === 'function' ? input.get(key) : input?.[key]

const pickBool = (input, key) => {
  const v = pick(input, key)
  return v === true || v === 'true'
}

export async function getEvents(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('events')
    .select('id, title, description, location, event_date, event_end_date, start_date, end_date, is_published, created_at')
    .order('created_at', { ascending: false })

  if (!showDeleted) {
    query = query.is('deleted_at', null)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data || []).map((row) => ({
    ...row,
    event_date: row.event_date || row.start_date || null,
    event_end_date: row.event_end_date || row.end_date || null,
  }))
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

export async function createEvent(input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const eventDate = pick(input, 'event_date') || pick(input, 'start_date') || null
  const eventEndDate = pick(input, 'event_end_date') || pick(input, 'end_date') || null

  const { data, error } = await supabase
    .from('events')
    .insert({
      title: pick(input, 'title'),
      description: pick(input, 'description') || null,
      location: pick(input, 'location') || null,
      event_date: eventDate,
      event_end_date: eventEndDate,
      start_date: eventDate,
      end_date: eventEndDate,
      is_published: pickBool(input, 'is_published'),
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true, data }
}

export async function updateEvent(id, input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const eventDate = pick(input, 'event_date') || pick(input, 'start_date') || null
  const eventEndDate = pick(input, 'event_end_date') || pick(input, 'end_date') || null

  const { error } = await supabase
    .from('events')
    .update({
      title: pick(input, 'title'),
      description: pick(input, 'description') || null,
      location: pick(input, 'location') || null,
      event_date: eventDate,
      event_end_date: eventEndDate,
      start_date: eventDate,
      end_date: eventEndDate,
      is_published: pickBool(input, 'is_published'),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true }
}

export async function softDeleteEvents(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('events')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true }
}

export async function restoreEvents(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('events')
    .update({ deleted_at: null })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/events')
  revalidatePath('/events')
  return { success: true }
}
