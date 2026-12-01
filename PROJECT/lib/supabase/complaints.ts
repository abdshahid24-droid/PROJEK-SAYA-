import 'server-only'

import type { SupabaseServerClient } from '@/lib/supabase/admin-auth'
import {
  complaintCategories,
  complaintFacilities,
  complaintStatuses,
  type ComplaintFilters,
  type ComplaintListRecord,
  type ComplaintSummary,
  type ComplaintPage,
  type ComplaintStatus,
  type ComplaintDetails,
} from '@/lib/admin/complaints'

export type {
  ComplaintDetails,
  ComplaintFilters,
  ComplaintListRecord,
  ComplaintPage,
  ComplaintStatus,
  ComplaintSummary,
} from '@/lib/admin/complaints'

const pageSize = 50
const listColumns = 'id,reference_number,facility,category,description,status,evidence_path,created_at'

function isDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export async function getAdminComplaintSnapshot(supabase: SupabaseServerClient) {
  const statusCounts = await Promise.all([
    supabase.from('complaints').select('id', { count: 'exact', head: true }),
    ...complaintStatuses.map((status) =>
      supabase.from('complaints').select('id', { count: 'exact', head: true }).eq('status', status),
    ),
  ])

  const listResult = await supabase
    .from('complaints')
    .select(listColumns, { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(0, pageSize - 1)

  const summary: ComplaintSummary = {
    total: statusCounts[0].count ?? 0,
    new: statusCounts[1].count ?? 0,
    reviewing: statusCounts[2].count ?? 0,
    inProgress: statusCounts[3].count ?? 0,
    resolved: statusCounts[4].count ?? 0,
  }

  if (statusCounts.some((result) => result.error) || listResult.error) {
    console.error('[admin] Complaint overview query failed', {
      code: listResult.error?.code ?? statusCounts.find((result) => result.error)?.error?.code,
    })
  }

  return {
    summary,
    page: {
      records: (listResult.data ?? []) as ComplaintListRecord[],
      totalCount: listResult.count ?? 0,
      page: 1,
      pageSize,
    },
    error: Boolean(statusCounts.some((result) => result.error) || listResult.error),
  }
}

export async function queryAdminComplaints(supabase: SupabaseServerClient, filters: ComplaintFilters = {}): Promise<ComplaintPage> {
  const requestedPage = Number.isSafeInteger(filters.page) && (filters.page ?? 1) > 0 ? filters.page as number : 1
  const page = Math.min(requestedPage, 10000)
  const safeSearch = typeof filters.search === 'string'
    ? filters.search.slice(0, 100).replace(/[^\p{L}\p{N}\s-]/gu, '').trim()
    : ''

  let query = supabase
    .from('complaints')
    .select(listColumns, { count: 'exact' })
    .order('created_at', { ascending: false })

  if (complaintStatuses.includes(filters.status as ComplaintStatus)) query = query.eq('status', filters.status)
  if (complaintCategories.includes(filters.category as (typeof complaintCategories)[number])) query = query.eq('category', filters.category)
  if (complaintFacilities.includes(filters.facility as (typeof complaintFacilities)[number])) query = query.eq('facility', filters.facility)
  if (isDate(filters.fromDate)) query = query.gte('created_at', `${filters.fromDate}T00:00:00.000Z`)
  if (isDate(filters.toDate)) query = query.lte('created_at', `${filters.toDate}T23:59:59.999Z`)
  if (safeSearch) {
    query = query.or([
      `reference_number.ilike.%${safeSearch}%`,
      `facility.ilike.%${safeSearch}%`,
      `category.ilike.%${safeSearch}%`,
      `description.ilike.%${safeSearch}%`,
    ].join(','))
  }

  const start = (page - 1) * pageSize
  const { data, count, error } = await query.range(start, start + pageSize - 1)
  if (error) {
    console.error('[admin] Complaint list query failed', { code: error.code })
    throw new Error('Aduan tidak dapat dimuatkan. Sila cuba lagi.')
  }

  return { records: (data ?? []) as ComplaintListRecord[], totalCount: count ?? 0, page, pageSize }
}

export async function getAdminComplaintDetails(supabase: SupabaseServerClient, id: string) {
  const { data, error } = await supabase
    .from('complaints')
    .select('id,reference_number,name,email,facility,category,description,status,evidence_path,admin_notes,created_at,updated_at,resolved_at')
    .eq('id', id)
    .maybeSingle()

  if (error || !data) return null
  return data as ComplaintDetails
}
