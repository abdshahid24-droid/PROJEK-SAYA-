'use client'

import { useEffect, useState } from 'react'
import { ImagePlus, LoaderCircle } from 'lucide-react'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

type ImageUploadFieldProps = {
  id: string
  label: string
  value: string
  required?: boolean
  hint?: string
  onChange: (value: string) => void
}

export function ImageUploadField({ id, label, value, required, hint, onChange }: ImageUploadFieldProps) {
  const [preview, setPreview] = useState(value)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setError(null)
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Pilih fail JPEG, PNG atau WebP.')
      event.target.value = ''
      return
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('Saiz fail tidak boleh melebihi 5 MB.')
      event.target.value = ''
      return
    }

    const localPreview = URL.createObjectURL(file)
    setPreview(localPreview)
    setUploading(true)

    try {
      const body = new FormData()
      body.set('file', file)
      const response = await fetch('/api/admin/media', { method: 'POST', body })
      const result = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !result.url) {
        setError(result.error ?? 'Imej tidak dapat dimuat naik.')
        return
      }
      onChange(result.url)
      setPreview(result.url)
    } catch {
      setError('Sambungan terganggu. Sila cuba muat naik sekali lagi.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <Field className="admin-field admin-image-field">
      <FieldLabel htmlFor={id}>{label}{required ? ' *' : ''}</FieldLabel>
      <Input
        id={id}
        type="url"
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setPreview(event.target.value)
          setError(null)
        }}
        placeholder="https://..."
        required={required}
      />
      <label className="admin-upload-control" htmlFor={`${id}-file`}>
        {uploading ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : <ImagePlus aria-hidden="true" />}
        <span>{uploading ? 'Sedang memuat naik…' : 'Pilih foto untuk dimuat naik'}</span>
        <input
          id={`${id}-file`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={handleFileChange}
          aria-label={`Muat naik ${label}`}
        />
      </label>
      <FieldDescription>{hint ?? 'JPEG, PNG atau WebP · maksimum 5 MB.'}</FieldDescription>
      <FieldDescription>Imej yang dimuat naik boleh diakses secara umum melalui URL awam.</FieldDescription>
      {preview && (
        <div className="admin-image-preview">
          <img src={preview} alt={`Pratonton ${label}`} loading="lazy" />
          <span>Pratonton imej</span>
        </div>
      )}
      {error && <p className="admin-field-error" role="alert">{error}</p>}
    </Field>
  )
}
