'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getAnnouncements() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('announcements')
    .select(`
      id, title, category, is_published, is_pinned, created_at,
      author:officers(name)
    `)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  
  if (error) throw new Error(error.message)
  return data
}

export async function getAnnouncementById(id) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('announcements')
    .select('*')
    .eq('id', id)
    .is('deleted_at', null)
    .single()
  
  if (error) throw new Error(error.message)
  return data
}

export async function createAnnouncement(formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Simple author assignment for demo purposes - normally we look up the officer linked to the user
  const { data: officer } = await supabase.from('officers').select('id').eq('user_id', user.id).single()

  const { data, error } = await supabase
    .from('announcements')
    .insert({
      title: formData.get('title'),
      content: formData.get('content'),
      category: formData.get('category'),
      is_published: formData.get('is_published') === 'true',
      is_pinned: formData.get('is_pinned') === 'true',
      author_id: officer?.id || null, // Might be null if admin has no officer profile
      published_at: formData.get('is_published') === 'true' ? new Date().toISOString() : null,
    })
    .select()
    .single()

  if (error) return { error: error.message }
  
  revalidatePath('/admin/announcements')
  revalidatePath('/announcements')
  revalidatePath('/')
  return { success: true, data }
}

export async function updateAnnouncement(id, formData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const isPublished = formData.get('is_published') === 'true'
  
  const { error } = await supabase
    .from('announcements')
    .update({
      title: formData.get('title'),
      content: formData.get('content'),
      category: formData.get('category'),
      is_published: isPublished,
      is_pinned: formData.get('is_pinned') === 'true',
      published_at: isPublished ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/announcements')
  revalidatePath('/announcements')
  revalidatePath('/')
  return { success: true }
}

export async function softDeleteAnnouncements(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('announcements')
    .update({ deleted_at: new Date().toISOString() })
    .in('id', ids)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/announcements')
  revalidatePath('/announcements')
  return { success: true }
}

export async function restoreAnnouncements(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('announcements')
    .update({ deleted_at: null })
    .in('id', ids)

  if (error) return { error: error.message }
  
  revalidatePath('/admin/announcements')
  revalidatePath('/announcements')
  return { success: true }
}
