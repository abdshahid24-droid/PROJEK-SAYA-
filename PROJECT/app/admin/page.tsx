import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AdminWorkspace } from '@/components/admin/admin-workspace'
import { getAdminSession } from '@/lib/supabase/admin-auth'
import { getAdminSnapshot } from '@/lib/supabase/content'
import { getAdminComplaintSnapshot } from '@/lib/supabase/complaints'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Dashboard Admin | Kelab Gimnasium UMSKAL',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const supabase = await createSupabaseServerClient()
  if (!supabase) {
    return (
      <main className="admin-unavailable">
        <div className="admin-unavailable-card">
          <p className="admin-login-kicker">KELAB GIMNASIUM UMSKAL</p>
          <h1>Sambungan belum tersedia</h1>
          <p>Dashboard memerlukan konfigurasi Supabase projek. Pemboleh ubah STORAGE_SUPABASE_URL dan STORAGE_SUPABASE_PUBLISHABLE_KEY (atau STORAGE_SUPABASE_ANON_KEY) perlu tersedia pada persekitaran server.</p>
          <a href="/admin/login">Kembali ke log masuk</a>
        </div>
      </main>
    )
  }

  const { user, isAdmin } = await getAdminSession(supabase)
  if (!user) redirect('/admin/login')
  if (!isAdmin) redirect('/admin/login?reason=unauthorized')

  const [snapshot, complaintSnapshot] = await Promise.all([
    getAdminSnapshot(supabase),
    getAdminComplaintSnapshot(supabase),
  ])
  return (
    <AdminWorkspace
      snapshot={snapshot}
      email={user.email ?? 'Admin'}
      complaintSummary={complaintSnapshot.summary}
      complaintPage={complaintSnapshot.page}
      complaintError={complaintSnapshot.error}
    />
  )
}
