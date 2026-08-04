'use server'

import { createAdminClient } from '@/utils/supabase/admin'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function inviteUser(email, role, fullName) {
  const adminClient = createAdminClient()
  const supabase = await createClient()
  
  // Verify current user is super_admin
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'super_admin') return { error: 'Only super administrators can invite users.' }

  // 1. Invite User
  const { data: authData, error: authError } = await adminClient.auth.admin.inviteUserByEmail(email)
  if (authError) return { error: authError.message }

  const newUserId = authData.user.id

  // 2. Update Profile & Role (using admin client to bypass RLS if needed, or normal client)
  await adminClient.from('profiles').update({
    full_name: fullName,
    role: role
  }).eq('id', newUserId)

  // 3. Update user_roles table
  await adminClient.from('user_roles').insert({
    user_id: newUserId,
    role: role,
    assigned_by: user.id
  })

  revalidatePath('/admin/users')
  return { success: true }
}

export async function disableUser(userId, disabled) {
  const adminClient = createAdminClient()
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user?.id).single()
  if (profile?.role !== 'super_admin') return { error: 'Only super administrators can disable users.' }

  const { error } = await adminClient.auth.admin.updateUserById(userId, { ban_duration: disabled ? '87600h' : 'none' })
  if (error) return { error: error.message }

  revalidatePath('/admin/users')
  return { success: true }
}

export async function assignRole(userId, newRole) {
  const adminClient = createAdminClient()
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user?.id).single()
  if (profile?.role !== 'super_admin') return { error: 'Only super administrators can assign roles.' }

  await adminClient.from('profiles').update({ role: newRole }).eq('id', userId)
  
  await adminClient.from('user_roles').insert({
    user_id: userId,
    role: newRole,
    assigned_by: user.id
  })

  revalidatePath('/admin/users')
  return { success: true }
}
