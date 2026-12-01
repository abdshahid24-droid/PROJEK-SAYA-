'use client'

import { useEffect, useMemo, useRef, useState, useTransition, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Download, ExternalLink, FileWarning, Search, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  getComplaintDetails,
  getComplaintEvidenceUrl,
  getComplaintPage,
  getComplaintSummary,
  updateComplaint,
} from '@/app/admin/complaint-actions'
import {
  complaintCategories,
  complaintFacilities,
  complaintStatuses,
  type ComplaintDetails,
  type ComplaintFilters,
  type ComplaintListRecord,
  type ComplaintPage,
  type ComplaintStatus,
  type ComplaintSummary,
} from '@/lib/admin/complaints'

type FilterFormState = {
  search: string
  status: string
  category: string
  facility: string
  fromDate: string
  toDate: string
}

const emptyFilters: FilterFormState = { search: '', status: '', category: '', facility: '', fromDate: '', toDate: '' }
const summaryCards: { key: keyof ComplaintSummary; label: string; description: string }[] = [
  { key: 'total', label: 'Jumlah Aduan', description: 'Semua rekod diterima' },
  { key: 'new', label: 'Aduan Baharu', description: 'Menunggu semakan' },
  { key: 'reviewing', label: 'Dalam Semakan', description: 'Sedang diteliti' },
  { key: 'inProgress', label: 'Dalam Tindakan', description: 'Tindakan sedang berjalan' },
  { key: 'resolved', label: 'Aduan Selesai', description: 'Telah diselesaikan' },
]

function formatDate(value: string) {
  return new Intl.DateTimeFormat('ms-MY', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function statusVariant(status: ComplaintStatus) {
  if (status === 'Selesai') return 'default' as const
  if (status === 'Baharu') return 'secondary' as const
  return 'outline' as const
}

export function ComplaintManagement({
  initialSummary,
  initialPage,
  initialError,
}: {
  initialSummary: ComplaintSummary
  initialPage: ComplaintPage
  initialError: boolean
}) {
  const router = useRouter()
  const detailDialog = useRef<HTMLDialogElement>(null)
  const [summary, setSummary] = useState(initialSummary)
  const [page, setPage] = useState(initialPage)
  const [filters, setFilters] = useState<FilterFormState>(emptyFilters)
  const [appliedFilters, setAppliedFilters] = useState<FilterFormState>(emptyFilters)
  const [details, setDetails] = useState<ComplaintDetails | null>(null)
  const [evidenceUrl, setEvidenceUrl] = useState('')
  const [exporting, setExporting] = useState(false)
  const [isPending, startTransition] = useTransition()
  const pageCount = Math.max(1, Math.ceil(page.totalCount / page.pageSize))

  useEffect(() => setSummary(initialSummary), [initialSummary])
  useEffect(() => setPage(initialPage), [initialPage])
  useEffect(() => {
    const dialog = detailDialog.current
    if (!dialog) return
    if (details && !dialog.open) dialog.showModal()
    if (!details && dialog.open) dialog.close()
  }, [details])

  const currentFilterCount = useMemo(
    () => Object.values(appliedFilters).filter(Boolean).length,
    [appliedFilters],
  )

  function applyFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextFilters = { ...filters }
    setAppliedFilters(nextFilters)
    startTransition(async () => {
      const result = await getComplaintPage({ ...nextFilters, page: 1 } satisfies ComplaintFilters)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setPage(result.page)
    })
  }

  function changePage(nextPage: number) {
    if (nextPage < 1 || nextPage > pageCount || nextPage === page.page) return
    startTransition(async () => {
      const result = await getComplaintPage({ ...appliedFilters, page: nextPage })
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setPage(result.page)
    })
  }

  function openDetails(record: ComplaintListRecord) {
    setEvidenceUrl('')
    startTransition(async () => {
      const result = await getComplaintDetails(record.id)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setDetails(result.complaint)
    })
  }

  function loadEvidence() {
    if (!details) return
    startTransition(async () => {
      const result = await getComplaintEvidenceUrl(details.id)
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      setEvidenceUrl(result.url)
    })
  }

  function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!details) return
    startTransition(async () => {
      const result = await updateComplaint(details.id, details.status, details.admin_notes ?? '')
      if (!result.ok) {
        toast.error(result.message)
        return
      }
      toast.success('Aduan berjaya dikemaskini.')
      const [refreshedPage, refreshedSummary] = await Promise.all([
        getComplaintPage({ ...appliedFilters, page: page.page }),
        getComplaintSummary(),
      ])
      if (refreshedPage.ok) setPage(refreshedPage.page)
      if (refreshedSummary.ok) setSummary(refreshedSummary.summary)
      setDetails(null)
      setEvidenceUrl('')
      router.refresh()
    })
  }

  async function exportCsv() {
    if (exporting) return
    setExporting(true)
    try {
      const response = await fetch('/api/admin/complaints/export', { cache: 'no-store' })
      if (!response.ok) {
        const result = await response.json() as { error?: string }
        toast.error(result.error || 'Eksport tidak dapat disediakan.')
        return
      }
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = 'aduan-gym-umskal.csv'
      anchor.click()
      URL.revokeObjectURL(objectUrl)
      toast.success('Eksport CSV berjaya dimuat turun.')
    } catch {
      toast.error('Eksport tidak dapat disediakan. Sila cuba lagi.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <section className="complaint-admin" aria-labelledby="complaint-admin-title">
      <div className="admin-page-heading">
        <div>
          <p className="admin-overline">PENGURUSAN MAKLUM BALAS</p>
          <h2 id="complaint-admin-title">Aduan &amp; Maklum Balas</h2>
          <p>Semak aduan komuniti secara sulit dan kemaskini status tindakan.</p>
        </div>
        <Button type="button" variant="outline" onClick={exportCsv} disabled={exporting}>
          <Download data-icon="inline-start" aria-hidden="true" />{exporting ? 'Menyediakan…' : 'Eksport CSV'}
        </Button>
      </div>

      <div className="complaint-stat-grid" aria-label="Ringkasan aduan">
        {summaryCards.map(({ key, label, description }) => (
          <Card className="complaint-stat-card" key={key} size="sm">
            <CardHeader><CardDescription>{label}</CardDescription><CardTitle>{summary[key].toLocaleString('ms-MY')}</CardTitle></CardHeader>
            <CardContent><p>{description}</p></CardContent>
          </Card>
        ))}
      </div>

      {initialError && <div className="admin-inline-alert" role="status">Sebahagian statistik aduan tidak dapat dimuatkan. Semak kebenaran admin pada Supabase.</div>}

      <Card className="admin-data-card complaint-list-card">
        <CardHeader className="complaint-filter-header">
          <div><CardTitle>Rekod Aduan</CardTitle><CardDescription>{currentFilterCount ? `${page.totalCount} rekod sepadan dengan penapis` : `${page.totalCount} aduan direkodkan`}</CardDescription></div>
          <Button type="button" variant="outline" size="sm" onClick={exportCsv} disabled={exporting}>
            <Download data-icon="inline-start" aria-hidden="true" />Eksport semua
          </Button>
        </CardHeader>
        <CardContent>
          <form className="complaint-filters" onSubmit={applyFilters}>
            <label className="complaint-filter-field complaint-filter-search" htmlFor="complaint-search"><span>Carian</span>
              <span className="complaint-search-control"><Search aria-hidden="true" /><Input id="complaint-search" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} placeholder="Rujukan atau butiran" maxLength={100} /></span>
            </label>
            <label className="complaint-filter-field" htmlFor="complaint-status-filter"><span>Status</span>
              <select id="complaint-status-filter" value={filters.status} onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}><option value="">Semua status</option>{complaintStatuses.map((status) => <option key={status}>{status}</option>)}</select>
            </label>
            <label className="complaint-filter-field" htmlFor="complaint-category-filter"><span>Kategori</span>
              <select id="complaint-category-filter" value={filters.category} onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}><option value="">Semua kategori</option>{complaintCategories.map((category) => <option key={category}>{category}</option>)}</select>
            </label>
            <label className="complaint-filter-field" htmlFor="complaint-facility-filter"><span>Fasiliti</span>
              <select id="complaint-facility-filter" value={filters.facility} onChange={(event) => setFilters((current) => ({ ...current, facility: event.target.value }))}><option value="">Semua fasiliti</option>{complaintFacilities.map((facility) => <option key={facility}>{facility}</option>)}</select>
            </label>
            <label className="complaint-filter-field" htmlFor="complaint-from-date"><span>Dari tarikh</span><Input id="complaint-from-date" type="date" value={filters.fromDate} onChange={(event) => setFilters((current) => ({ ...current, fromDate: event.target.value }))} /></label>
            <label className="complaint-filter-field" htmlFor="complaint-to-date"><span>Hingga tarikh</span><Input id="complaint-to-date" type="date" value={filters.toDate} onChange={(event) => setFilters((current) => ({ ...current, toDate: event.target.value }))} /></label>
            <div className="complaint-filter-actions"><Button type="submit" disabled={isPending}>Tapis aduan</Button><Button type="button" variant="ghost" disabled={isPending} onClick={() => { setFilters(emptyFilters); setAppliedFilters(emptyFilters); startTransition(async () => { const result = await getComplaintPage({ page: 1 }); if (result.ok) setPage(result.page) }) }}>Set semula</Button></div>
          </form>

          <div className="complaint-table-scroll">
            {page.records.length ? (
              <table className="complaint-table">
                <caption>Rekod aduan; maklumat peribadi hanya dipaparkan dalam butiran yang dilindungi.</caption>
                <thead><tr><th>Rujukan / Tarikh</th><th>Fasiliti</th><th>Kategori &amp; Butiran</th><th>Status</th><th>Bukti</th><th><span className="sr-only">Tindakan</span></th></tr></thead>
                <tbody>{page.records.map((record) => (
                  <tr key={record.id}>
                    <td><strong className="complaint-reference">{record.reference_number}</strong><time dateTime={record.created_at}>{formatDate(record.created_at)}</time></td>
                    <td>{record.facility}</td>
                    <td><strong>{record.category}</strong><p className="complaint-list-description">{record.description}</p></td>
                    <td><Badge variant={statusVariant(record.status)}>{record.status}</Badge></td>
                    <td>{record.evidence_path ? <span className="complaint-evidence-indicator"><ShieldCheck aria-hidden="true" /> Tersedia</span> : <span className="complaint-no-evidence">Tiada</span>}</td>
                    <td><Button type="button" size="sm" variant="outline" onClick={() => openDetails(record)} disabled={isPending}>Lihat</Button></td>
                  </tr>
                ))}</tbody>
              </table>
            ) : (
              <div className="admin-empty-state"><span className="admin-empty-icon"><FileWarning aria-hidden="true" /></span><h3>Tiada aduan dijumpai</h3><p>Cuba ubah penapis atau carian anda.</p></div>
            )}
          </div>

          {pageCount > 1 && <div className="admin-pagination"><Button type="button" variant="outline" size="sm" disabled={isPending || page.page === 1} onClick={() => changePage(page.page - 1)}>Sebelumnya</Button><span aria-live="polite">Halaman {page.page} daripada {pageCount}</span><Button type="button" variant="outline" size="sm" disabled={isPending || page.page === pageCount} onClick={() => changePage(page.page + 1)}>Seterusnya</Button></div>}
        </CardContent>
      </Card>

      <dialog ref={detailDialog} className="complaint-detail-dialog" aria-labelledby="complaint-detail-title" onCancel={(event) => { event.preventDefault(); setDetails(null) }} onClose={() => { setDetails(null); setEvidenceUrl('') }}>
        {details && <form onSubmit={saveDetails} className="complaint-detail-content">
          <div className="complaint-detail-heading"><div><p className="admin-overline">BUTIRAN ADUAN</p><h3 id="complaint-detail-title">{details.reference_number}</h3></div><Badge variant={statusVariant(details.status)}>{details.status}</Badge></div>
          <dl className="complaint-detail-grid"><div><dt>Tarikh dihantar</dt><dd>{formatDate(details.created_at)}</dd></div><div><dt>Fasiliti</dt><dd>{details.facility}</dd></div><div><dt>Kategori</dt><dd>{details.category}</dd></div><div><dt>Nama</dt><dd>{details.name || 'Tidak dinyatakan'}</dd></div><div><dt>Emel</dt><dd>{details.email || 'Tidak dinyatakan'}</dd></div></dl>
          <div className="complaint-detail-description"><strong>Butiran aduan</strong><p>{details.description}</p></div>
          <div className="complaint-detail-evidence"><strong>Gambar bukti</strong>{details.evidence_path ? evidenceUrl ? <a href={evidenceUrl} target="_blank" rel="noreferrer">Buka gambar (pautan tamat dalam 3 minit) <ExternalLink aria-hidden="true" /></a> : <Button type="button" variant="outline" size="sm" onClick={loadEvidence} disabled={isPending}>Jana pautan selamat</Button> : <span>Tiada gambar bukti dilampirkan.</span>}</div>
          <label className="complaint-detail-field" htmlFor="complaint-update-status"><span>Status tindakan</span><select id="complaint-update-status" value={details.status} onChange={(event) => setDetails((current) => current ? { ...current, status: event.target.value as ComplaintStatus } : current)}>{complaintStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
          <label className="complaint-detail-field" htmlFor="complaint-admin-notes"><span>Nota pentadbir <small>(sulit, tidak dipaparkan kepada umum)</small></span><Textarea id="complaint-admin-notes" maxLength={5000} rows={4} value={details.admin_notes ?? ''} onChange={(event) => setDetails((current) => current ? { ...current, admin_notes: event.target.value } : current)} /></label>
          <div className="admin-editor-actions"><Button type="button" variant="outline" disabled={isPending} onClick={() => setDetails(null)}>Tutup</Button><Button type="submit" disabled={isPending}>{isPending ? 'Menyimpan…' : 'Simpan perubahan'}</Button></div>
        </form>}
      </dialog>
    </section>
  )
}
