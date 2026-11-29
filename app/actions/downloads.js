'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

/**
 * Creates the `media` row for an already-uploaded file and the `downloads` row pointing to it.
 * payload: { title, file_name, file_url, file_type, file_size, storage_path }
 */
export async function createDownload(payload) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const title = payload?.title?.trim()
  if (!title) return { error: 'Title is required' }
  if (!payload?.file_url || !payload?.file_name) return { error: 'A file is required' }

  const { data: media, error: mediaError } = await supabase
    .from('media')
    .insert({
      file_name: payload.file_name,
      file_url: payload.file_url,
      file_type: payload.file_type || null,
      file_size: payload.file_size ?? null,
      uploaded_by: user.id,
    })
    .select('id')
    .single()

  if (mediaError) return { error: mediaError.message }

  const { data, error } = await supabase
    .from('downloads')
    .insert({ title, file_id: media.id })
    .select()
    .single()

  if (error) {
    // roll back the orphaned media row
    await supabase.from('media').delete().eq('id', media.id)
    return { error: error.message }
  }

  revalidatePath('/admin/downloads')
  return { success: true, data }
}

export async function renameDownload(id, title) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const trimmed = title?.trim()
  if (!trimmed) return { error: 'Title is required' }

  const { data, error } = await supabase
    .from('downloads')
    .update({ title: trimmed })
    .eq('id', id)
    .select('id')

  if (error) return { error: error.message }
  if (!data || data.length === 0) return { error: 'Download not found or you do not have permission to edit it' }

  revalidatePath('/admin/downloads')
  return { success: true }
}

export async function deleteDownload(id) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { data, error } = await supabase
    .from('downloads')
    .delete()
    .eq('id', id)
    .select('id')

  if (error) return { error: error.message }
  if (!data || data.length === 0) return { error: 'Download not found or you do not have permission to delete it' }

  revalidatePath('/admin/downloads')
  return { success: true }
}
