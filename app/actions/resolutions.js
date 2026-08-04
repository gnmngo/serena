'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

// Helper to get or create the Resolutions category
async function getResolutionsCategoryId(supabase) {
  const { data, error } = await supabase
    .from('document_categories')
    .select('id')
    .ilike('name', 'Resolutions')
    .maybeSingle()

  if (error) throw new Error(error.message)
  
  if (data) return data.id

  // If it doesn't exist, create it
  const { data: newCat, error: insertError } = await supabase
    .from('document_categories')
    .insert({ name: 'Resolutions', description: 'Student Council Resolutions' })
    .select('id')
    .single()

  if (insertError) throw new Error(insertError.message)
  return newCat.id
}

export async function getResolutions() {
  const supabase = await createClient()
  const categoryId = await getResolutionsCategoryId(supabase)

  const { data, error } = await supabase
    .from('documents')
    .select('id, title, version, is_published, created_at, file:media(file_name, file_url)')
    .eq('category_id', categoryId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  
  if (error) throw new Error(error.message)
  return data
}

export async function createResolution(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const categoryId = await getResolutionsCategoryId(supabase)

  const { data, error } = await supabase
    .from('documents')
    .insert({
      title: formData.get('title'),
      description: formData.get('description'),
      is_published: formData.get('is_published') === 'true',
      version: formData.get('version') || '1.0',
      category_id: categoryId
    })
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/admin/resolutions')
  return { success: true, data }
}

export async function updateResolution(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('documents')
    .update({
      title: formData.get('title'),
      description: formData.get('description'),
      is_published: formData.get('is_published') === 'true',
      version: formData.get('version')
    })
    .eq('id', id)
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/admin/resolutions')
  return { success: true, data }
}

export async function softDeleteResolutions(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('documents')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/resolutions')
  return { success: true }
}
