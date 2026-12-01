'use server'

import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import { getAdminSession } from '@/lib/supabase/admin-auth'

export type LoginState = { error: string | null }

export async function loginAdmin(_previousState: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (!email || !password || email.length > 320 || password.length > 1024) {
    return { error: 'Sila masukkan e-mel dan kata laluan yang sah.' }
  }

  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return { error: 'Sambungan Supabase belum tersedia. Sila cuba semula sebentar lagi.' }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    const message = error.message.toLowerCase()
    if (message.includes('email not confirmed') || message.includes('email_not_confirmed')) {
      return { error: 'E-mel akaun ini belum disahkan. Sila hubungi pentadbir sistem.' }
    }
    if (message.includes('too many requests') || message.includes('rate limit')) {
      return { error: 'Terlalu banyak percubaan. Sila tunggu sebentar sebelum mencuba lagi.' }
    }
    if (message.includes('invalid login credentials') || message.includes('invalid_credentials')) {
      return { error: 'E-mel atau kata laluan tidak sah.' }
    }
    console.error('[admin] Sign-in failed', { code: error.code })
    return { error: 'Log masuk gagal buat sementara waktu. Sila cuba lagi.' }
  }

  const { isAdmin } = await getAdminSession(supabase)
  if (!isAdmin) {
    await supabase.auth.signOut()
    return { error: 'Akses admin tidak dibenarkan untuk akaun ini.' }
  }

  redirect('/admin')
}

export async function logoutAdmin() {
  const supabase = await createSupabaseServerClient()
  if (supabase) await supabase.auth.signOut()
  redirect('/admin/login')
}
