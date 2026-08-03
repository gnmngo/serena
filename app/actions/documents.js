'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getDocuments() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('documents')
    .select('id, title, version, is_published, created_at, file:media(file_name, file_url)')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  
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
      is_published: formData.get('is_published') === 'true',
      version: formData.get('version') || '1.0'
    })
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/admin/documents')
  revalidatePath('/transparency')
  return { success: true, data }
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
  revalidatePath('/transparency')
  return { success: true }
}
