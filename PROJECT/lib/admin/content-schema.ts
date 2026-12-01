export type FieldKind = 'text' | 'textarea' | 'url' | 'image' | 'date' | 'number' | 'boolean'

export type ContentField = {
  key: string
  label: string
  kind: FieldKind
  required?: boolean
  hint?: string
}

export type ContentTable =
  | 'programs'
  | 'announcements'
  | 'leadership'
  | 'gallery'
  | 'facilities'
  | 'portfolios'
  | 'site_settings'

export type ContentRecord = Record<string, string | number | boolean | null | undefined> & {
  id: string
  created_at?: string | null
  published: boolean
}

export type ContentResource = {
  table: ContentTable
  label: string
  singular: string
  description: string
  primaryField: string
  secondaryField: string
  fields: ContentField[]
}

export const contentResources: Record<ContentTable, ContentResource> = {
  programs: {
    table: 'programs',
    label: 'Program & Aktiviti',
    singular: 'program',
    description: 'Urus program dan aktiviti kelab yang dipaparkan kepada orang awam.',
    primaryField: 'title',
    secondaryField: 'category',
    fields: [
      { key: 'title', label: 'Nama program', kind: 'text', required: true },
      { key: 'category', label: 'Kategori', kind: 'text' },
      { key: 'description', label: 'Penerangan', kind: 'textarea' },
      { key: 'image_url', label: 'Foto program', kind: 'image', hint: 'Foto pilihan untuk kad program.' },
      { key: 'event_date', label: 'Tarikh program', kind: 'date' },
      { key: 'location', label: 'Lokasi', kind: 'text' },
      { key: 'session', label: 'Sesi', kind: 'text' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  announcements: {
    table: 'announcements',
    label: 'Hebahan',
    singular: 'hebahan',
    description: 'Sediakan pengumuman, pautan dan foto untuk dipaparkan di laman utama.',
    primaryField: 'title',
    secondaryField: 'content',
    fields: [
      { key: 'title', label: 'Tajuk hebahan', kind: 'text', required: true },
      { key: 'content', label: 'Kandungan', kind: 'textarea' },
      { key: 'image_url', label: 'Foto hebahan', kind: 'image' },
      { key: 'link_url', label: 'Pautan berkaitan', kind: 'url', hint: 'Gunakan URL https:// atau http://.' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  leadership: {
    table: 'leadership',
    label: 'Kepimpinan MTME',
    singular: 'rekod kepimpinan',
    description: 'Kemaskini nama jawatan, ahli, sesi dan keterangan kepimpinan.',
    primaryField: 'full_name',
    secondaryField: 'position',
    fields: [
      { key: 'full_name', label: 'Nama penuh', kind: 'text', required: true },
      { key: 'position', label: 'Jawatan', kind: 'text', required: true },
      { key: 'department', label: 'Majlis / portfolio', kind: 'text', hint: 'Contoh: Majlis Tertinggi atau Majlis Eksekutif.' },
      { key: 'session', label: 'Sesi', kind: 'text' },
      { key: 'photo_url', label: 'Foto ahli', kind: 'image' },
      { key: 'description', label: 'Penerangan tugas', kind: 'textarea' },
      { key: 'sort_order', label: 'Turutan paparan', kind: 'number' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  portfolios: {
    table: 'portfolios',
    label: 'Portfolio',
    singular: 'portfolio',
    description: 'Urus nama portfolio dan skop tanggungjawabnya.',
    primaryField: 'name',
    secondaryField: 'description',
    fields: [
      { key: 'name', label: 'Nama portfolio', kind: 'text', required: true },
      { key: 'description', label: 'Penerangan', kind: 'textarea' },
      { key: 'icon', label: 'Nama ikon (pilihan)', kind: 'text' },
      { key: 'sort_order', label: 'Turutan paparan', kind: 'number' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  gallery: {
    table: 'gallery',
    label: 'Galeri',
    singular: 'foto galeri',
    description: 'Muat naik foto dan pilih kapsyen untuk galeri awam.',
    primaryField: 'title',
    secondaryField: 'category',
    fields: [
      { key: 'title', label: 'Tajuk foto', kind: 'text', required: true },
      { key: 'image_url', label: 'Foto', kind: 'image', required: true },
      { key: 'category', label: 'Kategori', kind: 'text' },
      { key: 'description', label: 'Kapsyen / penerangan', kind: 'textarea' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  facilities: {
    table: 'facilities',
    label: 'Fasiliti',
    singular: 'fasiliti',
    description: 'Kemaskini maklumat pusat gimnasium dan pusat kecergasan secara berasingan.',
    primaryField: 'name',
    secondaryField: 'location',
    fields: [
      { key: 'name', label: 'Nama fasiliti', kind: 'text', required: true },
      { key: 'description', label: 'Penerangan', kind: 'textarea' },
      { key: 'image_url', label: 'Foto fasiliti', kind: 'image' },
      { key: 'booking_url', label: 'Pautan tempahan', kind: 'url', hint: 'Pautan sedia ada tidak diubah melainkan anda menyimpannya di sini.' },
      { key: 'operating_hours', label: 'Waktu operasi', kind: 'textarea' },
      { key: 'location', label: 'Lokasi', kind: 'text' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
  site_settings: {
    table: 'site_settings',
    label: 'Tetapan Website',
    singular: 'tetapan laman',
    description: 'Tetapan yang diterbitkan boleh digunakan pada bahagian awam laman web.',
    primaryField: 'setting_key',
    secondaryField: 'setting_value',
    fields: [
      { key: 'setting_key', label: 'Kunci tetapan', kind: 'text', required: true, hint: 'Contoh: hero_description, about_description, site_notice.' },
      { key: 'setting_value', label: 'Nilai tetapan', kind: 'textarea' },
      { key: 'published', label: 'Terbitkan kepada umum', kind: 'boolean' },
    ],
  },
}

export const contentTables = Object.keys(contentResources) as ContentTable[]

export function selectColumns(table: ContentTable) {
  const keys = contentResources[table].fields.map((field) => field.key)
  return ['id', 'created_at', ...keys].filter((key, index, all) => all.indexOf(key) === index).join(',')
}
