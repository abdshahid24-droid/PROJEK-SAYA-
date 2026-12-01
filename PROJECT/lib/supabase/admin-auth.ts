import 'server-only'

import type { User } from '@supabase/supabase-js'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export type SupabaseServerClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>

export async function getAdminSession(supabase: SupabaseServerClient) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { user: null, isAdmin: false }
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from('admin_users')
    .select('id')
    .eq('id', user.id)
    .maybeSingle()

  return { user: user as User, isAdmin: Boolean(adminRecord && !adminError) }
}

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return null

  const { user, isAdmin } = await getAdminSession(supabase)
  if (!user || !isAdmin) return null

  return { supabase, user }
}
