'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getProjects() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('id, title, status, budget, completion_percentage, is_published, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  
  if (error) throw new Error(error.message)
  return data
}

export async function createProject(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Simple title to slug converter
  const title = formData.get('title')
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4)

  const { data, error } = await supabase
    .from('projects')
    .insert({
      title,
      slug,
      description: formData.get('description'),
      status: formData.get('status') || 'planned',
      budget: formData.get('budget') || 0,
      completion_percentage: formData.get('completion_percentage') || 0,
      is_published: formData.get('is_published') === 'true'
    })
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  revalidatePath('/')
  return { success: true, data }
}

export async function softDeleteProjects(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('projects')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/projects')
  revalidatePath('/projects')
  revalidatePath('/')
  return { success: true }
}
