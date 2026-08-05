import { createClient } from '@supabase/supabase-js'

// This client bypasses RLS and should ONLY be used in Server Actions or Route Handlers
// and ONLY by administrators with the 'super_admin' role (or equivalent).
export const createAdminClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || 'dummy',
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      }
    }
  )
}
