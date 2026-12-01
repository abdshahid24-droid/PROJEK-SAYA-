import 'server-only'

import { contentTables, selectColumns, type ContentRecord, type ContentTable } from '@/lib/admin/content-schema'
import { createSupabaseServerClient } from '@/lib/supabase/server'
import type { SupabaseServerClient } from '@/lib/supabase/admin-auth'

export type AdminTableSnapshot = {
  records: ContentRecord[]
  totalCount: number
  publishedCount: number
  error: boolean
}

export type AdminSnapshot = Record<ContentTable, AdminTableSnapshot>

export async function getAdminSnapshot(supabase: SupabaseServerClient): Promise<AdminSnapshot> {
  const entries = await Promise.all(
    contentTables.map(async (table) => {
      const [listResult, publishedResult] = await Promise.all([
        supabase
          .from(table)
          .select(selectColumns(table), { count: 'exact' })
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from(table)
          .select('id', { count: 'exact', head: true })
          .eq('published', true),
      ])

      if (listResult.error) {
        console.error('[admin] Content list query failed', { table, code: listResult.error.code })
      }

      return [
        table,
        {
          records: (listResult.data ?? []) as unknown as ContentRecord[],
          totalCount: listResult.count ?? 0,
          publishedCount: publishedResult.count ?? 0,
          error: Boolean(listResult.error || publishedResult.error),
        },
      ] as const
    }),
  )

  return Object.fromEntries(entries) as AdminSnapshot
}

export async function getPublishedContent(table: ContentTable): Promise<ContentRecord[]> {
  const supabase = await createSupabaseServerClient()
  if (!supabase) return []

  const baseQuery = supabase
    .from(table)
    .select(selectColumns(table))
    .eq('published', true)
  const orderedQuery = table === 'leadership' || table === 'portfolios'
    ? baseQuery.order('sort_order', { ascending: true }).order('created_at', { ascending: false })
    : baseQuery.order('created_at', { ascending: false })
  const { data, error } = await orderedQuery.limit(100)

  if (error) {
    console.error('[public] Published content query failed', { table, code: error.code })
    return []
  }

  return (data ?? []) as unknown as ContentRecord[]
}
