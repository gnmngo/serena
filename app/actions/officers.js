'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getOfficers() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('officers')
    .select('id, name, position, biography, committee_id, contact_email, photo_url, term_start, term_end, created_at, committees(name)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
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

export async function createOfficer(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('officers')
    .insert({
      name: formData.get('name'),
      position: formData.get('position'),
      biography: formData.get('biography'),
      committee_id: formData.get('committee_id') || null,
      contact_email: formData.get('contact_email'),
      photo_url: formData.get('photo_url'),
      term_start: formData.get('term_start') || null,
      term_end: formData.get('term_end') || null
    })
    .select()
    .single()
    
  if (error) return { error: error.message }
  
  revalidatePath('/admin/officers')
  revalidatePath('/officers')
  return { success: true, data }
}

export async function updateOfficer(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('officers')
    .update({
      name: formData.get('name'),
      position: formData.get('position'),
      biography: formData.get('biography'),
      committee_id: formData.get('committee_id') || null,
      contact_email: formData.get('contact_email'),
      photo_url: formData.get('photo_url'),
      term_start: formData.get('term_start') || null,
      term_end: formData.get('term_end') || null,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/officers')
  revalidatePath('/officers')
  return { success: true }
}

export async function softDeleteOfficers(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('officers').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/officers')
  return { success: true }
}

export async function restoreOfficers(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('officers').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/officers')
  return { success: true }
}
