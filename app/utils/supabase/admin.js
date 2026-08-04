// app/utils/supabase/admin.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const createAdminClient = () => {
  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn('Missing SUPABASE_SERVICE_ROLE_KEY or NEXT_PUBLIC_SUPABASE_URL');
  }
  return createClient(supabaseUrl || 'https://dummy.supabase.co', supabaseServiceKey || 'dummy', {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
};