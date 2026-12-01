export const complaintStatuses = ['Baharu', 'Dalam Semakan', 'Dalam Tindakan', 'Selesai'] as const
export const complaintFacilities = [
  'Pusat Gimnasium UMSKAL',
  'Pusat Kecergasan UMSKAL',
  'Website & Sistem Tempahan',
  'Lain-lain',
] as const
export const complaintCategories = [
  'Kerosakan Peralatan',
  'Masalah Kebersihan',
  'Masalah Tempahan',
  'Keselamatan',
  'Cadangan Penambahbaikan',
  'Lain-lain',
] as const

export type ComplaintStatus = (typeof complaintStatuses)[number]
export type ComplaintFilters = {
  search?: string
  status?: string
  category?: string
  facility?: string
  fromDate?: string
  toDate?: string
  page?: number
}
export type ComplaintListRecord = {
  id: string
  reference_number: string
  facility: string
  category: string
  description: string
  status: ComplaintStatus
  evidence_path: string | null
  created_at: string
}
export type ComplaintDetails = ComplaintListRecord & {
  name: string | null
  email: string | null
  admin_notes: string | null
  updated_at: string
  resolved_at: string | null
}
export type ComplaintSummary = {
  total: number
  new: number
  reviewing: number
  inProgress: number
  resolved: number
}
export type ComplaintPage = {
  records: ComplaintListRecord[]
  totalCount: number
  page: number
  pageSize: number
}
