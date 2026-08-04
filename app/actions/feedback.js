'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function submitFeedback(formData) {
  const supabase = await createClient()
  
  const payload = {
    submitter_name: formData.get('name') || 'Anonymous',
    student_number: formData.get('student_number') || null,
    category: formData.get('category'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    status: 'received',
    is_public: false
  }

  const { error } = await supabase.from('feedback').insert(payload)
  
  if (error) {
    return { error: error.message }
  }

  // Also create an admin notification
  await supabase.from('admin_notifications').insert({
    title: 'New Feedback Submitted',
    description: `Subject: ${payload.subject}`,
    type: 'feedback',
    priority: 'normal'
  })

  revalidatePath('/feedback')
  return { success: true }
}

export async function getFeedback() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('feedback')
    .select('*')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data
}

export async function softDeleteFeedback(ids) {
  const supabase = await createClient()
  const { error } = await supabase.from('feedback').update({ deleted_at: new Date().toISOString() }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/feedback')
  return { success: true }
}
