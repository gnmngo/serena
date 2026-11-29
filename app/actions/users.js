'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '../lib/supabase/server'
import { revalidatePath } from 'next/cache'

const ROLES = ['admin', 'super_admin']

// Verifies the caller is a signed-in super administrator. Returns { user } or { error }.
async function requireSuperAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (profile?.role !== 'super_admin') return { error: 'Only super administrators can do this.' }
  return { user }
}

export async function inviteUser(email, role, fullName) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth
  if (!ROLES.includes(role)) return { error: 'Invalid role.' }

  const adminClient = createAdminClient()
  const origin = process.env.NEXT_PUBLIC_SITE_URL || ''
  const { data: authData, error: authError } = await adminClient.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/admin/reset-password`,
  })
  if (authError) return { error: authError.message }

  const newUserId = authData.user.id

  // The profile row may be created by a DB trigger; upsert covers both cases.
  const { error: profileError } = await adminClient
    .from('profiles')
    .upsert({ id: newUserId, full_name: fullName, role }, { onConflict: 'id' })
  if (profileError) return { error: 'User invited, but saving the profile failed: ' + profileError.message }

  await adminClient.from('user_roles').delete().eq('user_id', newUserId)
  const { error: roleError } = await adminClient
    .from('user_roles')
    .insert({ user_id: newUserId, role, assigned_by: auth.user.id })
  if (roleError) return { error: 'User invited, but saving the role failed: ' + roleError.message }

  revalidatePath('/admin/users')
  return { success: true }
}

export async function disableUser(userId, disabled) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth
  if (userId === auth.user.id) return { error: 'You cannot disable your own account.' }

  const adminClient = createAdminClient()
  const { error } = await adminClient.auth.admin.updateUserById(userId, { ban_duration: disabled ? '87600h' : 'none' })
  if (error) return { error: error.message }

  revalidatePath('/admin/users')
  return { success: true }
}

export async function assignRole(userId, newRole) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth
  if (!ROLES.includes(newRole)) return { error: 'Invalid role.' }
  if (userId === auth.user.id) return { error: 'You cannot change your own role.' }

  const adminClient = createAdminClient()
  const { error } = await adminClient.from('profiles').update({ role: newRole }).eq('id', userId)
  if (error) return { error: error.message }

  await adminClient.from('user_roles').delete().eq('user_id', userId)
  const { error: roleError } = await adminClient
    .from('user_roles')
    .insert({ user_id: userId, role: newRole, assigned_by: auth.user.id })
  if (roleError) return { error: roleError.message }

  revalidatePath('/admin/users')
  return { success: true }
}

export async function deleteUser(userId) {
  const auth = await requireSuperAdmin()
  if (auth.error) return auth
  if (userId === auth.user.id) return { error: 'You cannot delete your own account.' }

  const adminClient = createAdminClient()
  const { error } = await adminClient.auth.admin.deleteUser(userId)
  if (error) return { error: error.message }

  revalidatePath('/admin/users')
  return { success: true }
}
