import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, CalendarDays } from 'lucide-react'
import type { ContentRecord } from '@/lib/admin/content-schema'

type Program = {
  number: string
  category: string
  status: string
  photos: { src: string; alt: string }[]
  title: string
  period?: string
  periodLabel?: string
  description: string
  focusTitle: string
  highlights: string[]
  sdgs?: string[]
}

const programs: Program[] = [
  {
    number: '01',
    category: 'Kesukarelawanan & Komuniti',
    status: 'PROGRAM KELAB',
    photos: [
      { src: '/images/fit-together-1.jpg', alt: 'Peserta berkumpul di luar Bilik Gimnasium UMSKAL dengan peralatan latihan.' },
      { src: '/images/fit-together-4.jpg', alt: 'Ruang gimnasium dengan peralatan senaman dan peserta program.' },
      { src: '/images/fit-together-2.jpg', alt: 'Peserta berada bersama peralatan gimnasium di ruang aktiviti.' },
    ],
    title: 'FIT TOGETHER, CLEAN TOGETHER',
    description: 'Program yang menggabungkan semangat kerjasama, kesukarelawanan dan kesedaran terhadap kepentingan kebersihan persekitaran gimnasium. Inisiatif ini mengetengahkan budaya tanggungjawab bersama dalam mewujudkan ruang kecergasan yang lebih bersih, selesa dan kondusif untuk komuniti UMSKAL.',
    focusTitle: 'Sorotan program',
    highlights: [
      'Semangat kesukarelawanan',
      'Kerjasama dan perpaduan',
      'Kebersihan persekitaran gimnasium',
    ],
  },
  {
    number: '02',
    category: 'Transformasi Diri & Kecergasan',
    status: 'TEMPOH DIRANCANG',
    photos: [
      { src: '/images/challenge-glow-up-3.jpeg', alt: 'Peserta Challenge Glow Up berkumpul untuk sesi bergambar.' },
      { src: '/images/challenge-glow-up-1.jpeg', alt: 'Peserta Challenge Glow Up berada di dalam gimnasium.' },
      { src: '/images/challenge-glow-up-2.jpeg', alt: 'Dua peserta bergambar di hadapan paparan Challenge Glow Up 2026.' },
    ],
    title: 'CHALLENGE GLOW UP 2026',
    period: '26 Mac – 26 Jun 2026',
    description: 'Challenge Glow Up merupakan inisiatif Kelab Gimnasium UMSKAL yang mengetengahkan keseimbangan antara kecergasan fizikal, kesihatan mental dan pembangunan kendiri. Program ini menggalakkan peserta membina disiplin, mengamalkan rutin senaman yang konsisten dan membentuk gaya hidup lebih sihat.',
    focusTitle: 'Fokus program',
    highlights: [
      'Transformasi kecergasan fizikal dan mental',
      'Pembentukan disiplin dan tabiat sihat',
      'Motivasi dan pembangunan keyakinan diri',
      'Amalan pemakanan seimbang',
      'Pemantauan kemajuan peserta',
    ],
    sdgs: [
      'SDG 3: Good Health and Well-Being',
      'SDG 4: Quality Education',
      'SDG 12: Responsible Consumption and Production',
    ],
  },
]

function mergePrograms(records: ContentRecord[]) {
  const merged = programs.map((program) => ({ ...program, photos: [...program.photos], highlights: [...program.highlights] }))

  for (const [index, record] of records.entries()) {
    const title = String(record.title ?? '').trim()
    if (!title) continue
    const imageUrl = typeof record.image_url === 'string' ? record.image_url : ''
    const date = typeof record.event_date === 'string' ? record.event_date : ''
    const location = typeof record.location === 'string' ? record.location : ''
    const incoming: Program = {
      number: String(index + 1).padStart(2, '0'),
      category: typeof record.category === 'string' && record.category ? record.category : 'Program kelab',
      status: typeof record.session === 'string' && record.session ? record.session : 'PROGRAM KELAB',
      photos: imageUrl ? [{ src: imageUrl, alt: `Foto ${title}` }] : [],
      title,
      period: date ? new Date(`${date}T00:00:00`).toLocaleDateString('ms-MY') : undefined,
      periodLabel: 'Tarikh program',
      description: typeof record.description === 'string' ? record.description : '',
      focusTitle: 'Maklumat program',
      highlights: [location ? `Lokasi: ${location}` : ''].filter(Boolean),
    }
    const existingIndex = merged.findIndex((program) => program.title.trim().toLocaleLowerCase('ms') === title.toLocaleLowerCase('ms'))
    if (existingIndex < 0) {
      merged.push(incoming)
      continue
    }
    const existing = merged[existingIndex]
    merged[existingIndex] = {
      ...existing,
      category: incoming.category || existing.category,
      status: incoming.status || existing.status,
      period: incoming.period || existing.period,
      periodLabel: incoming.period ? incoming.periodLabel : existing.periodLabel,
      description: incoming.description || existing.description,
      photos: [...existing.photos, ...incoming.photos.filter((photo) => !existing.photos.some((item) => item.src === photo.src))],
      highlights: [...new Set([...existing.highlights, ...incoming.highlights])],
    }
  }

  return merged
}

export function ProgramShowcase({ programsFromDatabase = [] }: { programsFromDatabase?: ContentRecord[] }) {
  const visiblePrograms = mergePrograms(programsFromDatabase)
  return (
    <section className="section activity-section" id="aktiviti" aria-labelledby="activity-title">
      <div className="section-shell activity-shell">
        <div className="activity-heading">
          <h2 id="activity-title">Program &amp; Aktiviti</h2>
        </div>

        <div className="program-grid">
          {visiblePrograms.map((program) => (
            <article className={`program-card program-card-${program.number}`} key={program.number} aria-labelledby={`program-title-${program.number}`}>
              <h3 id={`program-title-${program.number}`}>{program.title}</h3>
              <p className="program-details">{program.category} · {program.status}</p>

              {program.period && (
                <p className="program-period">
                  <CalendarDays aria-hidden="true" />
                  <span><strong>{program.periodLabel ?? 'Tempoh dirancang'}</strong>{program.period}</span>
                </p>
              )}

              <p className="program-description">{program.description}</p>

              <div className="program-focus">
                <h4>{program.focusTitle}</h4>
                <ul>
                  {program.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </div>

              {program.sdgs && (
                <div className="program-sdgs">
                  <h4>Penjajaran SDG</h4>
                  <ul>
                    {program.sdgs.map((sdg) => <li key={sdg}>{sdg}</li>)}
                  </ul>
                </div>
              )}

              {program.photos.length > 0 && (
                <div className="program-gallery" role="group" aria-label={`Galeri foto ${program.title}`}>
                  {program.photos.map((photo, index) => (
                    <figure className={`program-photo${index === 0 ? ' program-photo-featured' : ''}`} key={`${photo.src}-${index}`}>
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(max-width: 640px) 90vw, (max-width: 1100px) 45vw, 520px"
                        className="program-photo-image"
                      />
                    </figure>
                  ))}
                </div>
              )}
              <Link className="program-gallery-link" href="#galeri">
                LIHAT FOTO DALAM GALERI <ArrowUpRight aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
