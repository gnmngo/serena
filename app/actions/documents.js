'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

const pick = (input, key) =>
  typeof input?.get === 'function' ? input.get(key) : input?.[key]

const pickBool = (input, key) => {
  const v = pick(input, key)
  return v === true || v === 'true'
}

export async function getDocuments(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('documents')
    .select('id, title, description, file_url, file_type, category, is_published, created_at, updated_at, media(file_url, file_name)')
    .order('created_at', { ascending: false })

  if (!showDeleted) {
    query = query.is('deleted_at', null)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data || []).map((doc) => ({
    ...doc,
    file_url: doc.file_url || doc.media?.file_url || '',
  }))
}

export async function createDocument(input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('documents')
    .insert({
      title: pick(input, 'title'),
      description: pick(input, 'description') || null,
      file_url: pick(input, 'file_url') || null,
      file_type: pick(input, 'file_type') || 'PDF',
      category: pick(input, 'category') || null,
      is_published: pickBool(input, 'is_published'),
    })
    .select()
    .single()

  if (error) return { error: error.message }

  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true, data }
}

export async function updateDocument(id, input) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('documents')
    .update({
      title: pick(input, 'title'),
      description: pick(input, 'description') || null,
      file_url: pick(input, 'file_url') || null,
      file_type: pick(input, 'file_type') || 'PDF',
      category: pick(input, 'category') || null,
      is_published: pickBool(input, 'is_published'),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true }
}

export async function softDeleteDocuments(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('documents')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true }
}

export async function restoreDocuments(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('documents')
    .update({ deleted_at: null })
    .in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true }
}
