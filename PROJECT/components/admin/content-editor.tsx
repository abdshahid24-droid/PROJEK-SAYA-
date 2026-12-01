'use client'

import { useState, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import type { ContentField, ContentRecord, ContentResource } from '@/lib/admin/content-schema'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ImageUploadField } from '@/components/admin/image-upload-field'

type ContentValues = Record<string, string | number | boolean | null | undefined>

type ContentEditorProps = {
  resource: ContentResource
  record?: ContentRecord | null
  saving: boolean
  onCancel: () => void
  onSave: (values: ContentValues) => void
}

function initialValues(resource: ContentResource, record?: ContentRecord | null): ContentValues {
  return Object.fromEntries(
    resource.fields.map((field) => [field.key, record?.[field.key] ?? (field.kind === 'boolean' ? false : '')]),
  )
}

function TextField({
  field,
  value,
  onChange,
}: {
  field: ContentField
  value: string | number | boolean | null | undefined
  onChange: (value: string) => void
}) {
  const id = `content-${field.key}`
  const stringValue = value == null ? '' : String(value)

  if (field.kind === 'image') {
    return (
      <ImageUploadField
        id={id}
        label={field.label}
        value={stringValue}
        required={field.required}
        hint={field.hint}
        onChange={onChange}
      />
    )
  }

  return (
    <Field className={`admin-field${field.kind === 'textarea' ? ' admin-field-wide' : ''}`}>
      <FieldLabel htmlFor={id}>{field.label}{field.required ? ' *' : ''}</FieldLabel>
      {field.kind === 'textarea' ? (
        <Textarea
          id={id}
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          maxLength={20000}
          required={field.required}
        />
      ) : (
        <Input
          id={id}
          type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : field.kind === 'url' ? 'url' : 'text'}
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
          min={field.kind === 'number' ? -100000 : undefined}
          max={field.kind === 'number' ? 100000 : undefined}
          maxLength={field.kind === 'text' || field.kind === 'url' ? 20000 : undefined}
          required={field.required}
        />
      )}
      {field.hint && <FieldDescription>{field.hint}</FieldDescription>}
    </Field>
  )
}

export function ContentEditor({ resource, record, saving, onCancel, onSave }: ContentEditorProps) {
  const [values, setValues] = useState<ContentValues>(() => initialValues(resource, record))
  const [formError, setFormError] = useState<string | null>(null)

  function updateField(key: string, value: string | boolean) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    onSave(values)
  }

  return (
    <form className="admin-editor" onSubmit={handleSubmit}>
      <div className="admin-editor-heading">
        <div>
          <p className="admin-overline">{record ? 'KEMASKINI REKOD' : 'REKOD BAHARU'}</p>
          <h3>{record ? `Kemaskini ${resource.singular}` : `Tambah ${resource.singular}`}</h3>
        </div>
        <Button type="button" variant="ghost" size="icon" aria-label="Tutup borang" onClick={onCancel}>
          <X aria-hidden="true" />
        </Button>
      </div>

      <FieldGroup className="admin-form-grid">
        {resource.fields.filter((field) => field.kind !== 'boolean').map((field) => (
          <TextField
            key={field.key}
            field={field}
            value={values[field.key]}
            onChange={(value) => updateField(field.key, value)}
          />
        ))}
      </FieldGroup>

      <Field className="admin-publish-field" orientation="horizontal">
        <Switch
          id="content-published"
          checked={Boolean(values.published)}
          onCheckedChange={(checked) => updateField('published', checked)}
        />
        <div className="admin-publish-copy">
          <FieldLabel htmlFor="content-published">Terbitkan kepada umum</FieldLabel>
          <FieldDescription>Jika dimatikan, rekod disimpan sebagai draf dan tidak dipaparkan di laman awam.</FieldDescription>
        </div>
      </Field>

      {formError && <p className="admin-field-error" role="alert">{formError}</p>}
      <div className="admin-editor-actions">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
          Batal
        </Button>
        <Button type="submit" disabled={saving}>
          <Check data-icon="inline-start" aria-hidden="true" />
          {saving ? 'Menyimpan…' : 'Simpan rekod'}
        </Button>
      </div>
    </form>
  )
}
