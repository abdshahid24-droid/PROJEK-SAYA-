import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/admin/login-form'
import { getAdminSession } from '@/lib/supabase/admin-auth'
import { createSupabaseServerClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Log Masuk Admin | Kelab Gimnasium UMSKAL',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>
}) {
  const params = await searchParams
  const supabase = await createSupabaseServerClient()
  if (supabase) {
    const { user, isAdmin } = await getAdminSession(supabase)
    if (user && isAdmin) redirect('/admin')
  }

  return (
    <main className="admin-login-page">
      <div className="admin-login-topbar">
        <Link href="/" className="admin-login-back">Kembali ke laman utama</Link>
        <span>PORTAL PENTADBIR</span>
      </div>
      <section className="admin-login-card" aria-labelledby="admin-login-title">
        <Link href="/" className="admin-login-brand" aria-label="Kelab Gimnasium UMSKAL, laman utama">
          <Image src="/images/club-logo-white.png" alt="Logo Kelab Gimnasium UMSKAL" width={88} height={76} priority />
        </Link>
        <p className="admin-login-kicker">KELAB GIMNASIUM UMSKAL</p>
        <h1 id="admin-login-title">Selamat kembali.</h1>
        <p className="admin-login-description">Log masuk menggunakan akaun admin yang telah didaftarkan.</p>
        {params.reason === 'unauthorized' && (
          <p className="admin-login-notice" role="status">Akaun ini tidak mempunyai akses pentadbir.</p>
        )}
        <LoginForm />
        <p className="admin-login-footnote">Akses terhad kepada pentadbir yang diberi kuasa.</p>
      </section>
      <p className="admin-login-footer">UNIVERSITI MALAYSIA SABAH · KAMPUS ANTARABANGSA LABUAN</p>
    </main>
  )
}
