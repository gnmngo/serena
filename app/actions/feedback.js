'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { createAdminClient } from '../lib/supabase/admin'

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

  // Also create an admin notification. Anonymous visitors cannot write this table under RLS,
  // so use the server-only service client (never exposed to the browser).
  try {
    await createAdminClient().from('admin_notifications').insert({
      title: 'New Feedback Submitted',
      description: `Subject: ${payload.subject}`,
      type: 'feedback',
      priority: 'normal'
    })
  } catch (e) {
    console.error('Admin notification failed:', e.message)
  }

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

const FEEDBACK_STATUSES = ['received', 'under_review', 'approved', 'implemented', 'declined']

export async function updateFeedback(id, { status, is_public }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  if (!FEEDBACK_STATUSES.includes(status)) return { error: 'Invalid status.' }

  const { error } = await supabase
    .from('feedback')
    .update({ status, is_public: !!is_public, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/admin/feedback')
  revalidatePath('/feedback')
  return { success: true }
}

export async function restoreFeedback(ids) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  const { error } = await supabase.from('feedback').update({ deleted_at: null }).in('id', ids)
  if (error) return { error: error.message }
  revalidatePath('/admin/feedback')
  return { success: true }
}