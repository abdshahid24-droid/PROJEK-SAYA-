'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Edit3,
  Images,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareText,
  Plus,
  Search,
  Settings2,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { deleteContent, getContentPage, saveContent } from '@/app/admin/content-actions'
import { logoutAdmin } from '@/app/admin/login/actions'
import { ContentEditor } from '@/components/admin/content-editor'
import { ComplaintManagement } from '@/components/admin/complaint-management'
import type { ComplaintPage, ComplaintSummary } from '@/lib/admin/complaints'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { contentResources, contentTables, type ContentRecord, type ContentTable } from '@/lib/admin/content-schema'

type TableSnapshot = {
  records: ContentRecord[]
  totalCount: number
  publishedCount: number
  error: boolean
}
type AdminSnapshot = Record<ContentTable, TableSnapshot>
type ContentValues = Record<string, string | number | boolean | null | undefined>
type ActiveView = 'overview' | 'complaints' | ContentTable

const navigation: { id: ActiveView; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'programs', label: 'Program & Aktiviti', icon: CalendarDays },
  { id: 'announcements', label: 'Hebahan', icon: Megaphone },
  { id: 'leadership', label: 'Kepimpinan MTME', icon: UsersRound },
  { id: 'portfolios', label: 'Portfolio', icon: BriefcaseBusiness },
  { id: 'gallery', label: 'Galeri', icon: Images },
  { id: 'facilities', label: 'Fasiliti', icon: Dumbbell },
  { id: 'site_settings', label: 'Tetapan Website', icon: Settings2 },
  { id: 'complaints', label: 'Aduan & Maklum Balas', icon: MessageSquareText },
]

export function AdminWorkspace({
  snapshot,
  email,
  complaintSummary,
  complaintPage,
  complaintError,
}: {
  snapshot: AdminSnapshot
  email: string
  complaintSummary: ComplaintSummary
  complaintPage: ComplaintPage
  complaintError: boolean
}) {
  const router = useRouter()
  const [activeView, setActiveView] = useState<ActiveView>('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [editingRecord, setEditingRecord] = useState<ContentRecord | null>(null)
  const [pendingDelete, setPendingDelete] = useState<ContentRecord | null>(null)
  const [search, setSearch] = useState('')
  const [appliedSearch, setAppliedSearch] = useState('')
  const [activePage, setActivePage] = useState(1)
  const [pageRecords, setPageRecords] = useState<ContentRecord[] | null>(null)
  const [resultCount, setResultCount] = useState<number | null>(null)
  const [isPending, startTransition] = useTransition()
  const deleteDialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = deleteDialogRef.current
    if (!dialog) return
    if (pendingDelete && !dialog.open) dialog.showModal()
    if (!pendingDelete && dialog.open) dialog.close()
  }, [pendingDelete])

  const totals = useMemo(() => {
    return contentTables.reduce(
      (result, table) => ({
        all: result.all + snapshot[table].totalCount,
        published: result.published + snapshot[table].publishedCount,
      }),
      { all: 0, published: 0 },
    )
  }, [snapshot])

  const recentRecords = useMemo(() => {
    return contentTables
      .flatMap((table) => snapshot[table].records.map((record) => ({ table, record })))
      .sort((left, right) => {
        const leftDate = left.record.created_at ? new Date(left.record.created_at).getTime() : 0
        const rightDate = right.record.created_at ? new Date(right.record.created_at).getTime() : 0
        return rightDate - leftDate
      })
      .slice(0, 6)
  }, [snapshot])

  const resource = activeView === 'overview' || activeView === 'complaints' ? null : contentResources[activeView]
  const tableState = resource ? snapshot[resource.table] : null
  const visibleRecords = pageRecords ?? tableState?.records ?? []
  const pageCount = Math.max(1, Math.ceil((resultCount ?? tableState?.totalCount ?? 0) / 100))

  function openView(view: ActiveView) {
    setActiveView(view)
    setCreating(false)
    setEditingRecord(null)
    setSearch('')
    setAppliedSearch('')
    setActivePage(1)
    setPageRecords(null)
    setResultCount(null)
    setMobileNavOpen(false)
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resource) return
    const searchTerm = search.trim()
    startTransition(async () => {
      const result = await getContentPage(resource.table, 1, searchTerm)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setAppliedSearch(searchTerm)
      setPageRecords(result.records)
      setResultCount(result.totalCount)
      setActivePage(1)
    })
  }

  function changePage(page: number) {
    if (!resource || page < 1 || page > pageCount || page === activePage) return
    startTransition(async () => {
      const result = await getContentPage(resource.table, page, appliedSearch)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setPageRecords(result.records)
      setResultCount(result.totalCount)
      setActivePage(page)
    })
  }

  function saveRecord(values: ContentValues) {
    if (!resource) return
    startTransition(async () => {
      const result = await saveContent(resource.table, editingRecord?.id ?? null, values)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      toast.success(editingRecord ? 'Perubahan berjaya disimpan.' : 'Rekod baharu berjaya ditambah.')
      router.refresh()
      setSearch('')
      setAppliedSearch('')
      setActivePage(1)
      setPageRecords(null)
      setResultCount(null)
      setCreating(false)
      setEditingRecord(null)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  function removeRecord() {
    if (!resource || !pendingDelete) return
    startTransition(async () => {
      const result = await deleteContent(resource.table, pendingDelete.id)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      toast.success('Rekod berjaya dipadam.')
      router.refresh()
      setSearch('')
      setAppliedSearch('')
      setActivePage(1)
      setPageRecords(null)
      setResultCount(null)
      setPendingDelete(null)
    })
  }

  return (
    <div className={`admin-shell${collapsed ? ' is-collapsed' : ''}`}>
      {mobileNavOpen && (
        <button
          type="button"
          className="admin-sidebar-backdrop"
          aria-label="Tutup navigasi"
          onClick={() => setMobileNavOpen(false)}
        />
      )}
      <aside className={`admin-sidebar${mobileNavOpen ? ' is-mobile-open' : ''}`} id="admin-navigation">
        <Link href="/" className="admin-brand" aria-label="Kelab Gimnasium UMSKAL, laman utama">
          <Image src="/images/club-logo-white.png" alt="" width={54} height={48} />
          <span className="admin-brand-copy">
            <strong>GYM UMSKAL</strong>
            <span>RUANG PENTADBIR</span>
          </span>
        </Link>

        <p className="admin-nav-label">PENGURUSAN</p>
        <nav className="admin-nav" aria-label="Navigasi pentadbir">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`admin-nav-item${activeView === id ? ' is-active' : ''}`}
              aria-current={activeView === id ? 'page' : undefined}
              title={collapsed ? label : undefined}
              onClick={() => openView(id)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <Link className="admin-nav-item" href="/" target="_blank" rel="noreferrer" title={collapsed ? 'Lihat Website' : undefined}>
            <ArrowUpRight aria-hidden="true" />
            <span>Lihat Website</span>
          </Link>
          <form action={logoutAdmin}>
            <Button type="submit" variant="ghost" className="admin-nav-item admin-logout" title={collapsed ? 'Log Keluar' : undefined}>
              <LogOut aria-hidden="true" />
              <span>Log Keluar</span>
            </Button>
          </form>
          <Separator className="admin-sidebar-separator" />
          <span className="admin-sidebar-caption">UNIVERSITI MALAYSIA SABAH</span>
        </div>
      </aside>

      <div className="admin-main-column">
        <header className="admin-topbar">
          <div className="admin-topbar-leading">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="admin-menu-toggle"
              aria-label={mobileNavOpen ? 'Tutup navigasi' : 'Buka navigasi'}
              aria-controls="admin-navigation"
              aria-expanded={mobileNavOpen}
              onClick={() => {
                setMobileNavOpen((open) => !open)
              }}
            >
              <Menu aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="admin-collapse-toggle"
              aria-label={collapsed ? 'Besarkan menu sisi' : 'Kecilkan menu sisi'}
              aria-expanded={!collapsed}
              onClick={() => setCollapsed((value) => !value)}
            >
              {collapsed ? <ChevronRight aria-hidden="true" /> : <ChevronLeft aria-hidden="true" />}
            </Button>
            <div>
              <p className="admin-topbar-kicker">PUSAT KAWALAN KELAB</p>
              <h1>{resource?.label ?? (activeView === 'complaints' ? 'Aduan & Maklum Balas' : 'Dashboard Overview')}</h1>
            </div>
          </div>
          <div className="admin-account">
            <span className="admin-account-avatar" aria-hidden="true">{email.slice(0, 1).toUpperCase()}</span>
            <span className="admin-account-copy"><strong>Pentadbir</strong><small>{email}</small></span>
          </div>
        </header>

        <main className="admin-content">
          {activeView === 'complaints' ? (
            <ComplaintManagement initialSummary={complaintSummary} initialPage={complaintPage} initialError={complaintError} />
          ) : resource && tableState ? (
            <section aria-labelledby="resource-title">
              <div className="admin-page-heading">
                <div>
                  <p className="admin-overline">KANDUNGAN LAMAN</p>
                  <h2 id="resource-title">{resource.label}</h2>
                  <p>{resource.description}</p>
                </div>
                <Button type="button" onClick={() => { setCreating(true); setEditingRecord(null) }}>
                  <Plus data-icon="inline-start" aria-hidden="true" /> Tambah {resource.singular}
                </Button>
              </div>

              {tableState.error && (
                <div className="admin-inline-alert" role="status">
                  Sebahagian rekod tidak dapat dimuatkan. Sahkan akses admin dan polisi RLS sedia ada.
                </div>
              )}

              {(creating || editingRecord) && (
                <ContentEditor
                  key={`${resource.table}-${editingRecord?.id ?? 'new'}`}
                  resource={resource}
                  record={editingRecord}
                  saving={isPending}
                  onCancel={() => { setCreating(false); setEditingRecord(null) }}
                  onSave={saveRecord}
                />
              )}

              <Card className="admin-data-card">
                <CardHeader className="admin-data-card-header">
                  <div>
                    <CardTitle>Semua {resource.label.toLocaleLowerCase('ms')}</CardTitle>
                    <CardDescription>
                      {appliedSearch ? `${resultCount ?? 0} rekod dijumpai` : `${tableState.totalCount} rekod · ${tableState.publishedCount} diterbitkan`}
                    </CardDescription>
                  </div>
                  <form className="admin-search-wrap" onSubmit={submitSearch}>
                    <Input
                      aria-label={`Cari ${resource.label.toLocaleLowerCase('ms')}`}
                      placeholder="Cari semua rekod…"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                    <Button type="submit" variant="outline" size="icon" aria-label="Cari semua rekod" disabled={isPending}>
                      <Search aria-hidden="true" />
                    </Button>
                  </form>
                </CardHeader>
                <CardContent className="admin-table-content">
                  {visibleRecords.length ? (
                    <Table className="admin-data-table">
                      <TableCaption>Senarai {resource.label.toLocaleLowerCase('ms')} yang disimpan.</TableCaption>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{contentResources[resource.table].fields.find((field) => field.key === resource.primaryField)?.label ?? 'Nama'}</TableHead>
                          <TableHead>Maklumat</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="admin-actions-heading">Tindakan</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {visibleRecords.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell className="admin-record-title">{String(record[resource.primaryField] ?? '—')}</TableCell>
                            <TableCell className="admin-record-detail">
                              {String(record[resource.secondaryField] ?? '—').slice(0, 110)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={record.published ? 'default' : 'outline'}>
                                {record.published ? 'Diterbitkan' : 'Draf'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="admin-row-actions">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  aria-label={`Kemaskini ${String(record[resource.primaryField] ?? resource.singular)}`}
                                  onClick={() => { setEditingRecord(record); setCreating(false) }}
                                >
                                  <Edit3 aria-hidden="true" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-sm"
                                  className="admin-delete-button"
                                  aria-label={`Padam ${String(record[resource.primaryField] ?? resource.singular)}`}
                                  onClick={() => setPendingDelete(record)}
                                >
                                  <Trash2 aria-hidden="true" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="admin-empty-state">
                      <span className="admin-empty-icon"><Search aria-hidden="true" /></span>
                      <h3>{search ? 'Tiada rekod sepadan' : 'Belum ada rekod'}</h3>
                      <p>{search ? 'Cuba kata carian yang berbeza.' : 'Rekod pertama anda boleh ditambah di sini. Kandungan laman sedia ada kekal dipaparkan sementara rekod diterbitkan belum tersedia.'}</p>
                      {!search && <Button type="button" variant="outline" onClick={() => setCreating(true)}><Plus data-icon="inline-start" aria-hidden="true" />Tambah rekod</Button>}
                    </div>
                  )}
                </CardContent>
                {pageCount > 1 && (
                  <div className="admin-pagination" aria-label="Navigasi halaman kandungan">
                    <Button type="button" variant="outline" size="sm" disabled={isPending || activePage === 1} onClick={() => changePage(activePage - 1)}>
                      <ChevronLeft data-icon="inline-start" aria-hidden="true" /> Sebelumnya
                    </Button>
                    <span aria-live="polite">Halaman {activePage} daripada {pageCount}</span>
                    <Button type="button" variant="outline" size="sm" disabled={isPending || activePage === pageCount} onClick={() => changePage(activePage + 1)}>
                      Seterusnya <ChevronRight data-icon="inline-end" aria-hidden="true" />
                    </Button>
                  </div>
                )}
              </Card>
            </section>
          ) : (
            <Overview
              snapshot={snapshot}
              totals={totals}
              recentRecords={recentRecords}
              complaintSummary={complaintSummary}
              onOpenView={openView}
            />
          )}
        </main>
      </div>

      <dialog
        ref={deleteDialogRef}
        className="admin-delete-dialog"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
        onCancel={(event) => { event.preventDefault(); setPendingDelete(null) }}
        onClose={() => setPendingDelete(null)}
      >
        <div className="admin-delete-dialog-content">
          <span className="admin-delete-dialog-icon"><Trash2 aria-hidden="true" /></span>
          <h2 id="delete-dialog-title">Padam rekod ini?</h2>
          <p id="delete-dialog-description">
            Rekod “{pendingDelete ? String(pendingDelete[resource?.primaryField ?? 'title'] ?? '') : ''}” akan dipadam secara kekal. Tindakan ini tidak boleh dibuat asal.
          </p>
          <div className="admin-editor-actions">
            <Button type="button" variant="outline" disabled={isPending} onClick={() => setPendingDelete(null)}>Batal</Button>
            <Button type="button" variant="destructive" disabled={isPending} onClick={removeRecord}>
              {isPending ? 'Memadam…' : 'Ya, padam rekod'}
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  )
}

function Overview({
  snapshot,
  totals,
  recentRecords,
  complaintSummary,
  onOpenView,
}: {
  snapshot: AdminSnapshot
  totals: { all: number; published: number }
  recentRecords: { table: ContentTable; record: ContentRecord }[]
  complaintSummary: ComplaintSummary
  onOpenView: (view: ActiveView) => void
}) {
  const totalDrafts = Math.max(0, totals.all - totals.published)
  const overviewCards = [
    { label: 'Jumlah kandungan', value: totals.all, detail: 'Semua rekod dalam pangkalan data' },
    { label: 'Telah diterbitkan', value: totals.published, detail: 'Kandungan yang boleh dilihat umum' },
    { label: 'Draf disimpan', value: totalDrafts, detail: 'Belum diterbitkan kepada umum' },
    { label: 'Aduan diterima', value: complaintSummary.total, detail: 'Maklum balas daripada komuniti' },
  ]

  return (
    <section aria-labelledby="overview-title">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">RINGKASAN PENGURUSAN</p>
          <h2 id="overview-title">Selamat datang.</h2>
          <p>Statistik dipaparkan terus daripada rekod Supabase anda.</p>
        </div>
        <Link className="admin-website-link" href="/" target="_blank" rel="noreferrer">Lihat website <ArrowUpRight aria-hidden="true" /></Link>
      </div>

      <div className="admin-stat-grid">
        {overviewCards.map((card) => (
          <Card className="admin-stat-card" key={card.label} size="sm">
            <CardHeader>
              <CardDescription>{card.label}</CardDescription>
              <CardTitle>{card.value.toLocaleString('ms-MY')}</CardTitle>
            </CardHeader>
            <CardContent><p>{card.detail}</p></CardContent>
          </Card>
        ))}
      </div>

      <div className="admin-overview-grid">
        <Card className="admin-overview-card">
          <CardHeader>
            <CardTitle>Pengurusan kandungan</CardTitle>
            <CardDescription>Pilih bahagian untuk menyunting, menyimpan draf atau menerbitkan rekod.</CardDescription>
          </CardHeader>
          <CardContent className="admin-overview-links">
            {navigation.filter((item) => item.id !== 'overview').map(({ id, label, icon: Icon }) => {
              const description = id === 'complaints'
                ? `${complaintSummary.total} aduan · ${complaintSummary.new} baharu`
                : `${snapshot[id as ContentTable].totalCount} rekod · ${snapshot[id as ContentTable].publishedCount} diterbitkan`
              return (
                <button type="button" className="admin-overview-link" key={id} onClick={() => onOpenView(id)}>
                  <span className="admin-overview-link-icon"><Icon aria-hidden="true" /></span>
                  <span><strong>{label}</strong><small>{description}</small></span>
                  <ChevronRight aria-hidden="true" />
                </button>
              )
            })}
          </CardContent>
        </Card>

        <Card className="admin-overview-card admin-recent-card">
          <CardHeader>
            <CardTitle>Rekod terkini</CardTitle>
            <CardDescription>Perubahan kandungan terbaru yang tersimpan.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentRecords.length ? (
              <ul className="admin-recent-list">
                {recentRecords.map(({ table, record }) => (
                  <li key={`${table}-${record.id}`}>
                    <button type="button" onClick={() => onOpenView(table)}>
                      <span className="admin-recent-marker" aria-hidden="true" />
                      <span className="admin-recent-copy">
                        <strong>{String(record[contentResources[table].primaryField] ?? contentResources[table].singular)}</strong>
                        <small>{contentResources[table].label} · {record.created_at ? new Date(record.created_at).toLocaleDateString('ms-MY') : 'Tarikh tidak tersedia'}</small>
                      </span>
                      <ChevronRight aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="admin-recent-empty">
                <p>Belum ada rekod kandungan dalam pangkalan data.</p>
                <p>Laman awam akan mengekalkan kandungan asal sehingga kandungan baharu diterbitkan.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
