import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/supabase/admin-auth'

export const dynamic = 'force-dynamic'

const exportLimit = 5000
const columns = [
  'reference_number',
  'created_at',
  'name',
  'email',
  'facility',
  'category',
  'description',
  'status',
  'admin_notes',
  'resolved_at',
] as const

function csvCell(value: unknown) {
  const text = value == null ? '' : String(value)
  const protectedText = /^[\s]*[=+@\-\t\r]/.test(text) ? `'${text}` : text
  return `"${protectedText.replaceAll('"', '""')}"`
}

export async function GET() {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Akses tidak dibenarkan.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  const { count, error: countError } = await admin.supabase
    .from('complaints')
    .select('id', { count: 'exact', head: true })

  if (countError) {
    console.error('[admin] Complaint export count failed', { code: countError.code })
    return NextResponse.json({ error: 'Eksport tidak dapat disediakan.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }
  if ((count ?? 0) > exportLimit) {
    return NextResponse.json({ error: `Eksport dihadkan kepada ${exportLimit} rekod. Gunakan penapis untuk mengecilkan julat.` }, { status: 413, headers: { 'Cache-Control': 'no-store' } })
  }

  const { data, error } = await admin.supabase
    .from('complaints')
    .select(columns.join(','))
    .order('created_at', { ascending: false })
    .range(0, exportLimit - 1)

  if (error) {
    console.error('[admin] Complaint export failed', { code: error.code })
    return NextResponse.json({ error: 'Eksport tidak dapat disediakan.' }, { status: 500, headers: { 'Cache-Control': 'no-store' } })
  }

  const rows = [
    columns.join(','),
    ...(data ?? []).map((row) => {
      const record = row as unknown as Record<(typeof columns)[number], unknown>
      return columns.map((column) => csvCell(record[column])).join(',')
    }),
  ]
  return new NextResponse(`\uFEFF${rows.join('\r\n')}`, {
    headers: {
      'Cache-Control': 'private, no-store, max-age=0',
      'Content-Disposition': 'attachment; filename="aduan-gym-umskal.csv"',
      'Content-Type': 'text/csv; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
