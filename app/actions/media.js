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

  // 1. Delete from table
  const { error: dbError } = await supabase
    .from('media')
    .update({ deleted_at: new Date().toISOString() }) // Soft delete in DB
    .eq('id', id)

  if (dbError) return { error: dbError.message }

  // Note: We might want to keep the file in storage if it's a soft delete, 
  // or hard delete if storage gets full. For now, we only soft delete in DB for audit trail.

  revalidatePath('/admin/media')
  return { success: true }
}
