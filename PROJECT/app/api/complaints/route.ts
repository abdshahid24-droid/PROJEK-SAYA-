import { createHmac, randomUUID } from 'node:crypto'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { createSupabaseServiceClient } from '@/lib/supabase/service'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const facilities = new Set([
  'Pusat Gimnasium UMSKAL',
  'Pusat Kecergasan UMSKAL',
  'Website & Sistem Tempahan',
  'Lain-lain',
])
const categories = new Set([
  'Kerosakan Peralatan',
  'Masalah Kebersihan',
  'Masalah Tempahan',
  'Keselamatan',
  'Cadangan Penambahbaikan',
  'Lain-lain',
])
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
const maxUploadBytes = 5 * 1024 * 1024

function text(value: FormDataEntryValue | null) {
  return typeof value === 'string' ? value.trim() : ''
}

function matchesImageSignature(bytes: Uint8Array, mimeType: string) {
  if (mimeType === 'image/jpeg') return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (mimeType === 'image/png') {
    return bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  }
  if (mimeType === 'image/webp') {
    return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  }
  return false
}

function getClientAddress(headerValues: Headers) {
  const forwarded = headerValues.get('x-forwarded-for')
  const address = forwarded?.split(',').at(-1)?.trim()
  return address && address.length <= 128 ? address : null
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get('content-length'))
  if (Number.isFinite(contentLength) && contentLength > maxUploadBytes + 128 * 1024) {
    return NextResponse.json({ error: 'Saiz penghantaran melebihi had 5 MB.' }, { status: 413 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Borang tidak dapat dibaca. Sila cuba lagi.' }, { status: 400 })
  }

  if (text(form.get('website'))) {
    return NextResponse.json({ error: 'Permohonan tidak dapat diproses.' }, { status: 400 })
  }

  const rawName = text(form.get('name'))
  const rawEmail = text(form.get('email')).toLowerCase()
  const facility = text(form.get('facility'))
  const category = text(form.get('category'))
  const description = text(form.get('description'))

  if (rawName.length > 160) return NextResponse.json({ error: 'Nama melebihi had yang dibenarkan.' }, { status: 400 })
  if (rawEmail.length > 254 || (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail))) return NextResponse.json({ error: 'Sila masukkan alamat e-mel yang sah.' }, { status: 400 })
  const name = rawName || null
  const email = rawEmail || null
  if (!facilities.has(facility) || !categories.has(category) || description.length < 10 || description.length > 5000) {
    return NextResponse.json({ error: 'Sila semak pilihan dan butiran aduan anda.' }, { status: 400 })
  }

  const evidenceEntry = form.get('evidence')
  const evidence = evidenceEntry instanceof File && evidenceEntry.size > 0 ? evidenceEntry : null
  if (evidence && (evidence.size > maxUploadBytes || !imageTypes.has(evidence.type))) {
    return NextResponse.json({ error: 'Gambar mestilah JPEG, PNG atau WebP dan tidak melebihi 5 MB.' }, { status: 400 })
  }

  const supabase = createSupabaseServiceClient()
  if (!supabase) {
    return NextResponse.json({ error: 'Sistem aduan belum tersedia. Sila cuba lagi kemudian.' }, { status: 503 })
  }

  const requestHeaders = await headers()
  const address = getClientAddress(requestHeaders)
  if (!address) return NextResponse.json({ error: 'Permohonan tidak dapat disahkan. Sila cuba lagi.' }, { status: 400 })

  const fingerprint = createHmac('sha256', process.env.STORAGE_SUPABASE_SERVICE_ROLE_KEY as string)
    .update(address)
    .digest('hex')

  let evidencePath: string | null = null
  let evidenceBytes: Uint8Array | null = null
  if (evidence) {
    evidenceBytes = new Uint8Array(await evidence.arrayBuffer())
    if (!matchesImageSignature(evidenceBytes, evidence.type)) {
      return NextResponse.json({ error: 'Kandungan fail bukan gambar yang disokong.' }, { status: 400 })
    }

    const extension = evidence.type === 'image/jpeg' ? 'jpg' : evidence.type === 'image/png' ? 'png' : 'webp'
    evidencePath = `${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`
  }

  const { data, error } = await supabase.rpc('submit_public_complaint', {
    p_fingerprint: fingerprint,
    p_name: name,
    p_email: email,
    p_facility: facility,
    p_category: category,
    p_description: description,
    p_evidence_path: evidencePath,
  })

  if (error || typeof data !== 'string') {
    if (error?.message.includes('rate_limited')) {
      return NextResponse.json({ error: 'Had penghantaran dicapai. Sila cuba semula kemudian.' }, { status: 429 })
    }
    console.error('[complaints] Submission failed', { code: error?.code })
    return NextResponse.json({ error: 'Maklum balas tidak dapat dihantar. Sila cuba lagi kemudian.' }, { status: 500 })
  }

  if (evidence && evidenceBytes && evidencePath) {
    const { error: uploadError } = await supabase.storage
      .from('complaints-evidence')
      .upload(evidencePath, evidenceBytes, { contentType: evidence.type, upsert: false })

    if (uploadError) {
      const { error: rollbackError } = await supabase
        .from('complaints')
        .delete()
        .eq('reference_number', data)
      console.error('[complaints] Evidence upload failed', {
        code: uploadError.name,
        rollbackCode: rollbackError?.code,
      })
      return NextResponse.json({ error: 'Gambar bukti tidak dapat dimuat naik. Sila cuba lagi.' }, { status: 500 })
    }
  }

  return NextResponse.json({ referenceNumber: data }, { status: 201 })
}
