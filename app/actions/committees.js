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

export async function createCommittee(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('committees')
    .insert({
      name: formData.get('name'),
      description: formData.get('description')
    })
    .select()
    .single()
    
  if (error) return { error: error.message }
  
  revalidatePath('/admin/committees')
  revalidatePath('/committees')
  return { success: true, data }
}

export async function updateCommittee(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('committees')
    .update({
      name: formData.get('name'),
      description: formData.get('description'),
      updated_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/committees')
  revalidatePath('/committees')
  return { success: true }
}

export async function softDeleteCommittees(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('committees').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/committees')
  return { success: true }
}

export async function restoreCommittees(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('committees').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/committees')
  return { success: true }
}
