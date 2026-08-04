import { createClient } from '@/utils/supabase/server'
import { createAdminClient } from '@/utils/supabase/admin'
import { UsersClient } from './UsersClient'

export const metadata = {
  title: 'User Management | Admin | SERENA',
}

export default async function UsersAdminPage() {
  const supabase = await createClient()
  const adminClient = createAdminClient()

  // Verify auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return <div>Unauthorized</div>

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'super_admin') {
    return <div className="p-12 text-center text-gray-500">Access Denied. Only super administrators can manage users.</div>
  }

  // Fetch users from Auth via Admin API
  const { data: authData } = await adminClient.auth.admin.listUsers()
  
  // Fetch profiles
  const { data: profiles } = await supabase.from('profiles').select('*')

  const mergedUsers = (authData?.users || []).map(u => {
    const p = profiles?.find(p => p.id === u.id) || {}
    return {
      id: u.id,
      email: u.email,
      created_at: u.created_at,
      last_sign_in_at: u.last_sign_in_at,
      is_banned: u.banned_until ? true : false,
      ...p
    }
  })

  return <UsersClient initialUsers={mergedUsers} />
}
