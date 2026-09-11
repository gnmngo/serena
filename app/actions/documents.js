'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getDocuments(showDeleted = false) {
  const supabase = await createClient()
  let query = supabase
    .from('documents')
    .select('id, title, description, file_url, file_type, category, is_published, created_at')
    .order('created_at', { ascending: false })
    
  if (!showDeleted) {
    query = query.is('deleted_at', null)
  }
  
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

export async function createDocument(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('documents')
    .insert({
      title: formData.get('title'),
      description: formData.get('description'),
      file_url: formData.get('file_url'),
      file_type: formData.get('file_type'),
      category: formData.get('category'),
      is_published: formData.get('is_published') === 'true'
    })
    .select()
    .single()
    
  if (error) return { error: error.message }
  
  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true, data }
}

export async function updateDocument(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('documents')
    .update({
      title: formData.get('title'),
      description: formData.get('description'),
      file_url: formData.get('file_url'),
      file_type: formData.get('file_type'),
      category: formData.get('category'),
      is_published: formData.get('is_published') === 'true',
      updated_at: new Date().toISOString()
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

  const { error } = await supabase.from('documents').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true }
}

export async function restoreDocuments(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase.from('documents').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/documents')
  revalidatePath('/documents')
  return { success: true }
}
