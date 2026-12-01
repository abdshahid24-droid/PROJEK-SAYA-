'use server'

import { revalidatePath } from 'next/cache'
import { contentResources, selectColumns, type ContentRecord, type ContentTable } from '@/lib/admin/content-schema'
import { requireAdmin } from '@/lib/supabase/admin-auth'

type ContentValues = Record<string, string | number | boolean | null | undefined>
type ActionResult = { ok: true } | { ok: false; message: string }

function safeUrl(value: string, allowRelative: boolean) {
  if (allowRelative && value.startsWith('/') && !value.startsWith('//')) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

function buildPayload(table: ContentTable, values: ContentValues) {
  const resource = contentResources[table]
  const payload: Record<string, string | number | boolean | null> = {}

  for (const field of resource.fields) {
    const value = values[field.key]

    if (field.kind === 'boolean') {
      payload[field.key] = value === true || value === 'true'
      continue
    }

    const text = typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
    if (field.required && !text) {
      return { error: `Sila lengkapkan medan “${field.label}”.` }
    }
    if (text.length > 20000) {
      return { error: `Medan “${field.label}” melebihi had panjang.` }
    }

    if (!text) {
      payload[field.key] = null
      continue
    }

    if ((field.kind === 'url' || field.kind === 'image') && !safeUrl(text, field.kind === 'image')) {
      return { error: `Sila masukkan URL yang sah untuk medan “${field.label}”.` }
    }
    if (field.kind === 'image' && !text.startsWith('/')) {
      try {
        const imageOrigin = new URL(text).origin
        const storageOrigin = process.env.STORAGE_SUPABASE_URL ? new URL(process.env.STORAGE_SUPABASE_URL).origin : ''
        if (!storageOrigin || imageOrigin !== storageOrigin) {
          return { error: 'Gunakan imej daripada bucket media awam atau laluan imej tempatan.' }
        }
      } catch {
        return { error: `Sila masukkan URL yang sah untuk medan “${field.label}”.` }
      }
    }

    if (field.kind === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return { error: `Sila pilih tarikh yang sah untuk medan “${field.label}”.` }
    }

    if (field.kind === 'number') {
      const number = Number(text)
      if (!Number.isSafeInteger(number)) {
        return { error: `Sila masukkan nombor bulat yang sah untuk medan “${field.label}”.` }
      }
      payload[field.key] = number
      continue
    }

    payload[field.key] = text
  }

  return { payload }
}

function isContentTable(value: unknown): value is ContentTable {
  return typeof value === 'string' && Object.hasOwn(contentResources, value)
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export async function saveContent(
  tableValue: string,
  recordId: string | null,
  values: ContentValues,
): Promise<ActionResult> {
  if (!isContentTable(tableValue)) return { ok: false, message: 'Jenis kandungan tidak sah.' }
  if (recordId !== null && (typeof recordId !== 'string' || !isUuid(recordId))) {
    return { ok: false, message: 'Rekod yang dipilih tidak sah.' }
  }
  if (!values || typeof values !== 'object' || Array.isArray(values)) {
    return { ok: false, message: 'Maklumat kandungan tidak sah.' }
  }

  const validated = buildPayload(tableValue, values)
  if ('error' in validated && validated.error) return { ok: false, message: validated.error }
  if (!('payload' in validated) || !validated.payload) {
    return { ok: false, message: 'Maklumat kandungan tidak sah.' }
  }
  const payload = validated.payload

  const admin = await requireAdmin()
  if (!admin) return { ok: false, message: 'Sesi admin tamat atau akses tidak dibenarkan. Sila log masuk semula.' }

  const query = recordId
    ? admin.supabase.from(tableValue).update(payload).eq('id', recordId)
    : admin.supabase.from(tableValue).insert(payload)
  const { data, error } = await query.select('id').maybeSingle()

  if (error || !data) {
    console.error('[admin] Content save failed', { table: tableValue, code: error?.code })
    if (error?.code === '23505' && tableValue === 'site_settings') {
      return { ok: false, message: 'Kunci tetapan ini sudah digunakan. Pilih kunci yang lain.' }
    }
    return { ok: false, message: 'Kandungan tidak dapat disimpan. Semak maklumat dan cuba lagi.' }
  }

  revalidatePath('/')
  revalidatePath('/admin')
  return { ok: true }
}

export async function getContentPage(
  tableValue: string,
  pageValue: number,
  searchValue = '',
): Promise<{ ok: true; records: ContentRecord[]; totalCount: number } | { ok: false; message: string }> {
  if (!isContentTable(tableValue) || !Number.isSafeInteger(pageValue) || pageValue < 1 || pageValue > 10000) {
    return { ok: false, message: 'Halaman kandungan tidak sah.' }
  }

  const admin = await requireAdmin()
  if (!admin) return { ok: false, message: 'Sesi admin tamat atau akses tidak dibenarkan. Sila log masuk semula.' }

  const pageSize = 100
  const start = (pageValue - 1) * pageSize
  const resource = contentResources[tableValue]
  const searchTerm = typeof searchValue === 'string'
    ? searchValue.slice(0, 100).replace(/[^\p{L}\p{N}\s-]/gu, '').trim()
    : ''
  let query = admin.supabase
    .from(tableValue)
    .select(selectColumns(tableValue), { count: 'exact' })
    .order('created_at', { ascending: false })

  if (searchTerm) {
    const searchableFields = resource.fields
      .filter((field) => ['text', 'textarea', 'url', 'image', 'date'].includes(field.kind))
      .map((field) => `${field.key}.ilike.%${searchTerm}%`)
    if (searchableFields.length) query = query.or(searchableFields.join(','))
  }

  const { data, count, error } = await query.range(start, start + pageSize - 1)
  if (error) {
    console.error('[admin] Content page query failed', { table: tableValue, code: error.code })
    return { ok: false, message: 'Rekod tidak dapat dimuatkan. Sila cuba lagi.' }
  }

  return { ok: true, records: (data ?? []) as unknown as ContentRecord[], totalCount: count ?? 0 }
}

export async function deleteContent(tableValue: string, recordId: string): Promise<ActionResult> {
  if (!isContentTable(tableValue) || !isUuid(recordId)) {
    return { ok: false, message: 'Rekod yang dipilih tidak sah.' }
  }

  const admin = await requireAdmin()
  if (!admin) return { ok: false, message: 'Sesi admin tamat atau akses tidak dibenarkan. Sila log masuk semula.' }

  const { data, error } = await admin.supabase
    .from(tableValue)
    .delete()
    .eq('id', recordId)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    console.error('[admin] Content delete failed', { table: tableValue, code: error?.code })
    return { ok: false, message: 'Kandungan tidak dapat dipadam. Sila cuba lagi.' }
  }

  revalidatePath('/')
  revalidatePath('/admin')
  return { ok: true }
}
