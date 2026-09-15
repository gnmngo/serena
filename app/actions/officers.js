'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getOfficers(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('officers')
    .select('id, name, position, biography, committee_id, contact_email, photo_url, created_at, committees(name)')
    .order('created_at', { ascending: true })

  if (!showDeleted) query = query.is('deleted_at', null)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function getOfficerById(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('officers')
    .select('*, committees(name)')
    .eq('id', id)
    .is('deleted_at', null)
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function createOfficer(payload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('officers')
    .insert({
      name: payload.name,
      position: payload.position,
      biography: payload.biography || null,
      committee_id: payload.committee_id || null,
      contact_email: payload.contact_email || null,
      photo_url: payload.photo_url || null,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/admin/officers')
  revalidatePath('/officers')
  return { success: true, data }
}

export async function updateOfficer(id, payload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('officers')
    .update({
      name: payload.name,
      position: payload.position,
      biography: payload.biography || null,
      committee_id: payload.committee_id || null,
      contact_email: payload.contact_email || null,
      photo_url: payload.photo_url || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/officers')
  revalidatePath('/officers')
  return { success: true }
}

export async function softDeleteOfficers(ids) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('officers')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/officers')
  return { success: true }
}

export async function restoreOfficers(ids) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('officers')
    .update({ deleted_at: null })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/officers')
  return { success: true }
}
