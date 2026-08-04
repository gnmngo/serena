'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function uploadMedia(formData) {
  const supabase = await createClient()
  
  const file = formData.get('file')
  const folder = formData.get('folder') || 'general'
  
  if (!file) {
    return { error: 'No file provided' }
  }

  // Get current user for audit and ownership
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)

  // Generate unique file path
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `${folder}/${fileName}`

  // 1. Upload to Supabase Storage (Bucket: 'media')
  const { data: storageData, error: storageError } = await supabase
    .storage
    .from('media')
    .upload(filePath, buffer, {
      contentType: file.type,
      cacheControl: '3600',
      upsert: false
    })

  if (storageError) {
    console.error(storageError)
    return { error: 'Failed to upload to storage bucket. Ensure the "media" bucket exists and permissions are granted.' }
  }

  // Get public URL
  const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(filePath)

  // 2. Save metadata to 'media' table
  const { data: mediaRecord, error: dbError } = await supabase
    .from('media')
    .insert({
      file_name: file.name,
      file_url: publicUrl,
      file_type: fileExt,
      mime_type: file.type,
      file_size: file.size,
      folder_path: folder,
      uploaded_by: user.id
    })
    .select()
    .single()

  if (dbError) {
    // Rollback storage if DB fails
    await supabase.storage.from('media').remove([filePath])
    return { error: dbError.message }
  }

  revalidatePath('/admin/media')
  return { success: true, data: mediaRecord }
}

export async function deleteMedia(id, filePath) {
  const supabase = await createClient()
  
  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  // Check usage
  const { data: usage } = await supabase.from('media_usage').select('id').eq('media_id', id)
  if (usage && usage.length > 0) {
    return { error: 'Cannot delete: File is currently in use by one or more records.' }
  }

  // 1. Delete from table
  const { error: dbError } = await supabase
    .from('media')
    .update({ deleted_at: new Date().toISOString() }) // Soft delete in DB
    .eq('id', id)

  if (dbError) return { error: dbError.message }

  revalidatePath('/admin/media')
  return { success: true }
}

export async function replaceMedia(id, formData) {
  const supabase = await createClient()
  const file = formData.get('file')
  if (!file) return { error: 'No file provided' }
  
  // get existing record
  const { data: existing } = await supabase.from('media').select('*').eq('id', id).single()
  if (!existing) return { error: 'Media not found' }

  const bytes = await file.arrayBuffer()
  const buffer = Buffer.from(bytes)
  
  // Create new path to bypass cache
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = `${existing.folder_path || 'general'}/${fileName}`
  
  // Upload new
  const { error: storageError } = await supabase.storage.from('media').upload(filePath, buffer, {
    contentType: file.type,
    upsert: false
  })
  
  if (storageError) return { error: storageError.message }
  
  const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(filePath)
  
  // Update DB
  const { data: updated, error: dbError } = await supabase.from('media').update({
    file_name: file.name,
    file_url: publicUrl,
    file_type: fileExt,
    mime_type: file.type,
    file_size: file.size,
    updated_at: new Date().toISOString()
  }).eq('id', id).select().single()
  
  if (dbError) return { error: dbError.message }
  
  revalidatePath('/admin/media')
  return { success: true, data: updated }
}
