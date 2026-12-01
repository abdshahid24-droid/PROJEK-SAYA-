'use server'

import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/supabase/admin-auth'
import { getAdminComplaintDetails, queryAdminComplaints } from '@/lib/supabase/complaints'
import { complaintStatuses, type ComplaintFilters, type ComplaintStatus } from '@/lib/admin/complaints'

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export async function getComplaintPage(filters: ComplaintFilters = {}) {
  const admin = await requireAdmin()
  if (!admin) return { ok: false as const, message: 'Sesi admin tamat atau akses tidak dibenarkan.' }

  try {
    const page = await queryAdminComplaints(admin.supabase, filters)
    return { ok: true as const, page }
  } catch {
    return { ok: false as const, message: 'Aduan tidak dapat dimuatkan. Sila cuba lagi.' }
  }
}

export async function getComplaintSummary() {
  const admin = await requireAdmin()
  if (!admin) return { ok: false as const, message: 'Sesi admin tamat atau akses tidak dibenarkan.' }

  const results = await Promise.all([
    admin.supabase.from('complaints').select('id', { count: 'exact', head: true }),
    ...complaintStatuses.map((status) => admin.supabase.from('complaints').select('id', { count: 'exact', head: true }).eq('status', status)),
  ])
  if (results.some((result) => result.error)) {
    return { ok: false as const, message: 'Statistik aduan tidak dapat dimuatkan.' }
  }

  return {
    ok: true as const,
    summary: {
      total: results[0].count ?? 0,
      new: results[1].count ?? 0,
      reviewing: results[2].count ?? 0,
      inProgress: results[3].count ?? 0,
      resolved: results[4].count ?? 0,
    },
  }
}

export async function getComplaintDetails(id: string) {
  if (!isUuid(id)) return { ok: false as const, message: 'Aduan yang dipilih tidak sah.' }
  const admin = await requireAdmin()
  if (!admin) return { ok: false as const, message: 'Sesi admin tamat atau akses tidak dibenarkan.' }

  const complaint = await getAdminComplaintDetails(admin.supabase, id)
  return complaint
    ? { ok: true as const, complaint }
    : { ok: false as const, message: 'Butiran aduan tidak dapat dimuatkan.' }
}

export async function updateComplaint(id: string, statusValue: string, notesValue: string) {
  if (!isUuid(id) || !complaintStatuses.includes(statusValue as ComplaintStatus)) {
    return { ok: false as const, message: 'Maklumat aduan tidak sah.' }
  }
  if (typeof notesValue !== 'string' || notesValue.length > 5000) {
    return { ok: false as const, message: 'Nota pentadbir melebihi had panjang.' }
  }

  const admin = await requireAdmin()
  if (!admin) return { ok: false as const, message: 'Sesi admin tamat atau akses tidak dibenarkan.' }

  const status = statusValue as ComplaintStatus
  const { data, error } = await admin.supabase
    .from('complaints')
    .update({
      status,
      admin_notes: notesValue.trim() || null,
      resolved_at: status === 'Selesai' ? new Date().toISOString() : null,
    })
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    console.error('[admin] Complaint update failed', { code: error?.code })
    return { ok: false as const, message: 'Aduan tidak dapat dikemaskini. Sila cuba lagi.' }
  }

  revalidatePath('/admin')
  return { ok: true as const }
}

export async function getComplaintEvidenceUrl(id: string) {
  if (!isUuid(id)) return { ok: false as const, message: 'Aduan yang dipilih tidak sah.' }
  const admin = await requireAdmin()
  if (!admin) return { ok: false as const, message: 'Sesi admin tamat atau akses tidak dibenarkan.' }

  const { data, error } = await admin.supabase
    .from('complaints')
    .select('evidence_path')
    .eq('id', id)
    .maybeSingle()

  if (error || !data?.evidence_path) return { ok: false as const, message: 'Gambar bukti tidak tersedia.' }
  const { data: signed, error: signedError } = await admin.supabase.storage
    .from('complaints-evidence')
    .createSignedUrl(data.evidence_path, 180)

  if (signedError || !signed?.signedUrl) {
    console.error('[admin] Complaint evidence signing failed', { code: signedError?.name })
    return { ok: false as const, message: 'Pautan gambar bukti tidak dapat dijana.' }
  }

  return { ok: true as const, url: signed.signedUrl }
}
