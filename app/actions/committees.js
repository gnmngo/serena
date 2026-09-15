'use server'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getCommittees(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('committees')
    .select('id, name, description, created_at')
    .order('created_at', { ascending: true })

  if (!showDeleted) query = query.is('deleted_at', null)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function createCommittee(payload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('committees')
    .insert({
      name: payload.name,
      description: payload.description || null,
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/admin/committees')
  revalidatePath('/committees')
  return { success: true, data }
}

export async function updateCommittee(id, payload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('committees')
    .update({
      name: payload.name,
      description: payload.description || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/committees')
  revalidatePath('/committees')
  return { success: true }
}

export async function softDeleteCommittees(ids) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('committees')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/committees')
  return { success: true }
}

export async function restoreCommittees(ids) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('committees')
    .update({ deleted_at: null })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/committees')
  return { success: true }
}
