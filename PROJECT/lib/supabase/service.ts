import 'server-only'

import { createClient } from '@supabase/supabase-js'

export function createSupabaseServiceClient() {
  const url = process.env.STORAGE_SUPABASE_URL
  const serviceRoleKey = process.env.STORAGE_SUPABASE_SERVICE_ROLE_KEY

  if (!url || !serviceRoleKey) return null

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  })
}
