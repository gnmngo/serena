'use server'

import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function wipeDemoData() {
  const supabase = await createClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'super_admin') return { error: 'Only super administrators can wipe demo data.' }

  // We simply delete records created before a certain time or just wipe everything except users and settings?
  // Usually "Wipe Demo Data" wipes all content tables.
  const tables = [
    'announcements', 'projects', 'documents', 'meeting_minutes', 
    'events', 'feedback', 'officers', 'committees', 'audit_logs', 'media'
  ]

  let errors = []
  
  for (const table of tables) {
    // Delete all records in table. (Supabase requires an eq or filter to delete all, so we use neq id null)
    const { error } = await supabase.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000')
    if (error) {
      console.error(`Failed to wipe ${table}:`, error)
      errors.push(error.message)
    }
  }

  revalidatePath('/admin/dashboard')
  
  if (errors.length > 0) {
    return { error: 'Some tables failed to wipe: ' + errors.join(', ') }
  }

  return { success: true }
}
