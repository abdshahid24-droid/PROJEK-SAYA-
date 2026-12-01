import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'

export const metadata: Metadata = {
  title: 'Notis Privasi | Kelab Gimnasium UMSKAL',
  description: 'Cara Kelab Gimnasium UMSKAL menggunakan dan melindungi aduan serta maklum balas yang dihantar melalui laman rasmi.',
  alternates: { canonical: '/polisi-privasi' },
  robots: { index: true, follow: true },
}

export default function PrivacyNoticePage() {
  return (
    <>
      <SiteHeader homePage={false} />
      <main className="legal-page">
        <article className="legal-shell">
          <Link className="legal-back-link" href="/"><ArrowLeft aria-hidden="true" /> Kembali ke laman utama</Link>
          <p className="eyebrow"><span className="eyebrow-mark" aria-hidden="true" /> KELAB GIMNASIUM UMSKAL</p>
          <h1>Notis Privasi</h1>
          <p className="legal-lead">Maklumat yang anda berikan melalui borang Aduan &amp; Maklum Balas digunakan untuk meneliti isu, mengurus tindakan susulan dan menambah baik fasiliti serta perkhidmatan kelab.</p>
          <section>
            <h2>Maklumat yang dikumpulkan</h2>
            <p>Nama dan emel adalah pilihan. Fasiliti, kategori dan butiran aduan diperlukan untuk memahami maklum balas anda. Anda juga boleh melampirkan satu imej bukti JPEG, PNG atau WebP sehingga 5 MB.</p>
            <p>Jangan sertakan nombor matrik, kata laluan, maklumat kewangan atau data sensitif yang tidak diperlukan.</p>
          </section>
          <section>
            <h2>Penggunaan dan akses</h2>
            <p>Maklumat digunakan oleh pentadbir Kelab Gimnasium UMSKAL yang diberi kuasa untuk menyemak aduan dan, jika emel diberikan, membuat susulan. Rekod aduan dan gambar bukti tidak dipaparkan secara umum. Nota pentadbir juga kekal sulit.</p>
            <p>Gambar bukti disimpan dalam storan persendirian. Akses untuk menyemak gambar diberi melalui pautan sementara kepada pentadbir yang dibenarkan.</p>
          </section>
          <section>
            <h2>Penyimpanan dan keselamatan</h2>
            <p>Aduan disimpan dalam sistem pengurusan kelab dengan kawalan akses pentadbir. Maklumat hanya patut dikongsi kepada pihak yang memerlukannya untuk mengurus isu berkenaan. Tempoh penyimpanan ditentukan oleh pengurusan berdasarkan keperluan operasi dan rekod kelab.</p>
          </section>
          <section>
            <h2>Soalan atau pembetulan</h2>
            <p>Untuk pertanyaan atau permintaan pembetulan maklumat, hubungi pihak pengurusan Kelab Gimnasium UMSKAL melalui saluran rasmi kelab yang dipautkan pada laman utama.</p>
          </section>
          <p className="legal-updated">Notis ini menerangkan pengendalian borang maklum balas pada laman web rasmi Kelab Gimnasium UMSKAL.</p>
        </article>
      </main>
    </>
  )
}
