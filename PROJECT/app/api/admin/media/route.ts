import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/supabase/admin-auth'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const requestUrl = new URL(request.url)
  const forwardedHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  const forwardedProtocol = (request.headers.get('x-forwarded-proto') ?? requestUrl.protocol.replace(':', '')).split(',')[0].trim()
  let sameOrigin = false
  try {
    const originUrl = new URL(origin ?? '')
    sameOrigin = originUrl.host === forwardedHost && originUrl.protocol === `${forwardedProtocol}:`
  } catch {
    sameOrigin = false
  }
  if (!sameOrigin) {
    return NextResponse.json({ error: 'Permintaan tidak sah.' }, { status: 403 })
  }

  const maxRequestSize = MAX_FILE_SIZE + 65536
  const contentLengthHeader = request.headers.get('content-length')
  const contentLength = contentLengthHeader ? Number(contentLengthHeader) : null
  if (contentLength !== null && (!Number.isSafeInteger(contentLength) || contentLength < 0 || contentLength > maxRequestSize)) {
    return NextResponse.json({ error: 'Saiz fail mesti tidak melebihi 5 MB.' }, { status: 413 })
  }

  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Akses admin tidak dibenarkan.' }, { status: 401 })
  }

  const contentType = request.headers.get('content-type')
  if (!contentType?.toLowerCase().startsWith('multipart/form-data;')) {
    return NextResponse.json({ error: 'Format muat naik tidak sah.' }, { status: 415 })
  }

  const reader = request.body?.getReader()
  if (!reader) {
    return NextResponse.json({ error: 'Fail muat naik tidak dapat dibaca.' }, { status: 400 })
  }

  const chunks: Uint8Array[] = []
  let receivedBytes = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      receivedBytes += value.byteLength
      if (receivedBytes > maxRequestSize) {
        await reader.cancel()
        return NextResponse.json({ error: 'Saiz fail mesti tidak melebihi 5 MB.' }, { status: 413 })
      }
      chunks.push(value)
    }
  } catch {
    return NextResponse.json({ error: 'Fail muat naik tidak dapat dibaca.' }, { status: 400 })
  }

  let formData: FormData
  try {
    const boundedRequest = new Request(request.url, {
      method: 'POST',
      headers: { 'content-type': contentType },
      body: new Blob(chunks),
    })
    formData = await boundedRequest.formData()
  } catch {
    return NextResponse.json({ error: 'Fail muat naik tidak dapat dibaca.' }, { status: 400 })
  }

  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Sila pilih satu fail imej.' }, { status: 400 })
  }

  const extension = IMAGE_EXTENSIONS[file.type]
  if (!extension) {
    return NextResponse.json({ error: 'Format dibenarkan ialah JPEG, PNG atau WebP.' }, { status: 415 })
  }
  if (file.size < 1 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Saiz imej mesti tidak melebihi 5 MB.' }, { status: 413 })
  }

  const objectPath = `${admin.user.id}/${crypto.randomUUID()}.${extension}`
  const { error } = await admin.supabase.storage.from('club-media').upload(objectPath, file, {
    contentType: file.type,
    cacheControl: '3600',
    upsert: false,
  })

  if (error) {
    console.error('[admin] Media upload failed', { code: error.name })
    return NextResponse.json({ error: 'Imej tidak dapat dimuat naik. Semak kebenaran admin dan cuba lagi.' }, { status: 403 })
  }

  const { data } = admin.supabase.storage.from('club-media').getPublicUrl(objectPath)
  return NextResponse.json({ url: data.publicUrl }, { status: 201 })
}
