import 'server-only'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function hasSupabaseConfiguration() {
  return Boolean(
    process.env.STORAGE_SUPABASE_URL &&
      (process.env.STORAGE_SUPABASE_PUBLISHABLE_KEY || process.env.STORAGE_SUPABASE_ANON_KEY),
  )
}

export async function createSupabaseServerClient() {
  const url = process.env.STORAGE_SUPABASE_URL
  const key = process.env.STORAGE_SUPABASE_PUBLISHABLE_KEY || process.env.STORAGE_SUPABASE_ANON_KEY

  if (!url || !key) return null

  const cookieStore = await cookies()

  return createServerClient(url, key, {
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
    },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Server Components cannot write cookies; proxy refreshes them for the next request.
        }
      },
    },
  })
}
