import { createClient } from '@supabase/supabase-js'

// This client bypasses RLS and should ONLY be used in Server Actions or Route Handlers
// and ONLY by administrators with the 'super_admin' role (or equivalent).
export const createAdminClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      }
    }
  )
}
