'use client'

import { useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, ImagePlus, Send } from 'lucide-react'

const facilities = [
  'Pusat Gimnasium UMSKAL',
  'Pusat Kecergasan UMSKAL',
  'Website & Sistem Tempahan',
  'Lain-lain',
]
const categories = [
  'Kerosakan Peralatan',
  'Masalah Kebersihan',
  'Masalah Tempahan',
  'Keselamatan',
  'Cadangan Penambahbaikan',
  'Lain-lain',
]

type SubmissionState = { kind: 'idle' } | { kind: 'error'; message: string } | { kind: 'success'; referenceNumber: string }

export function FeedbackForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, setState] = useState<SubmissionState>({ kind: 'idle' })
  const [submitting, setSubmitting] = useState(false)
  const [fileName, setFileName] = useState('')

  async function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting || !formRef.current) return
    setSubmitting(true)
    setState({ kind: 'idle' })

    try {
      const response = await fetch('/api/complaints', {
        method: 'POST',
        body: new FormData(formRef.current),
      })
      const result = await response.json() as { referenceNumber?: string; error?: string }
      if (!response.ok || !result.referenceNumber) {
        setState({ kind: 'error', message: result.error || 'Maklum balas tidak dapat dihantar. Sila cuba lagi.' })
        return
      }
      setState({ kind: 'success', referenceNumber: result.referenceNumber })
      formRef.current.reset()
      setFileName('')
    } catch {
      setState({ kind: 'error', message: 'Sambungan terganggu. Maklum balas anda belum disahkan; sila cuba lagi.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="feedback-layout">
      <div className="feedback-aside">
        <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" /> SUARA KOMUNITI</p>
        <h2 id="feedback-title">Aduan &amp;<br /><span>Maklum Balas</span></h2>
        <p className="feedback-intro">Bantu kami meningkatkan kualiti fasiliti dan perkhidmatan Kelab Gimnasium UMSKAL.</p>
        <div className="feedback-privacy">
          <span className="feedback-privacy-icon"><Check aria-hidden="true" /></span>
          <p>Maklumat anda hanya digunakan oleh pihak pengurusan untuk meneliti dan memberi maklum balas terhadap aduan ini.</p>
        </div>
        <p className="feedback-privacy-link">Lihat <Link href="/polisi-privasi">Notis Privasi <ArrowUpRight aria-hidden="true" /></Link></p>
      </div>

      <form className="feedback-form" ref={formRef} onSubmit={submitFeedback}>
        {state.kind === 'success' ? (
          <div className="feedback-success" role="status" aria-live="polite">
            <span className="feedback-success-icon"><Check aria-hidden="true" /></span>
            <p className="feedback-success-kicker">PENGHANTARAN BERJAYA</p>
            <h3>Terima kasih!</h3>
            <p>Aduan atau maklum balas anda telah diterima oleh pihak pengurusan Kelab Gimnasium UMSKAL.</p>
            <div className="feedback-reference"><span>NOMBOR RUJUKAN</span><strong>{state.referenceNumber}</strong></div>
            <button className="feedback-new-submit" type="button" onClick={() => setState({ kind: 'idle' })}>Hantar maklum balas lain</button>
          </div>
        ) : (
          <>
            <div className="feedback-field-grid">
              <label className="feedback-field" htmlFor="feedback-name">
                <span>Nama Penuh <small>Pilihan</small></span>
                <input id="feedback-name" name="name" type="text" autoComplete="name" maxLength={160} placeholder="Nama anda" />
              </label>
              <label className="feedback-field" htmlFor="feedback-email">
                <span>Emel <small>Pilihan · untuk susulan</small></span>
                <input id="feedback-email" name="email" type="email" autoComplete="email" maxLength={254} placeholder="nama@contoh.com" />
              </label>
              <label className="feedback-field" htmlFor="feedback-facility">
                <span>Fasiliti Berkaitan <b aria-hidden="true">*</b></span>
                <select id="feedback-facility" name="facility" required defaultValue="">
                  <option value="" disabled>Pilih fasiliti</option>
                  {facilities.map((facility) => <option key={facility}>{facility}</option>)}
                </select>
              </label>
              <label className="feedback-field" htmlFor="feedback-category">
                <span>Kategori Aduan <b aria-hidden="true">*</b></span>
                <select id="feedback-category" name="category" required defaultValue="">
                  <option value="" disabled>Pilih kategori</option>
                  {categories.map((category) => <option key={category}>{category}</option>)}
                </select>
              </label>
              <label className="feedback-field feedback-field-wide" htmlFor="feedback-description">
                <span>Butiran Aduan / Maklum Balas <b aria-hidden="true">*</b></span>
                <textarea id="feedback-description" name="description" required minLength={10} maxLength={5000} rows={5} placeholder="Kongsikan maklumat yang membantu kami memahami perkara ini…" />
                <small>10–5,000 aksara</small>
              </label>
            </div>
            <label className="feedback-upload" htmlFor="feedback-evidence">
              <ImagePlus aria-hidden="true" />
              <span><strong>{fileName || 'Muat naik gambar bukti'}</strong><small>JPEG, PNG atau WebP · Maksimum 5 MB · Pilihan</small></span>
              <input
                id="feedback-evidence"
                name="evidence"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')}
              />
            </label>
            <div className="feedback-honeypot" aria-hidden="true">
              <label htmlFor="feedback-website">Jangan isi ruangan ini</label>
              <input id="feedback-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>
            {state.kind === 'error' && <p className="feedback-error" role="alert">{state.message}</p>}
            <div className="feedback-submit-row">
              <p>Medan bertanda <b aria-hidden="true">*</b> wajib diisi.</p>
              <button className="button button-accent feedback-submit" type="submit" disabled={submitting}>
                {submitting ? 'MENGHANTAR…' : 'HANTAR MAKLUM BALAS'} <Send aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  )
}
