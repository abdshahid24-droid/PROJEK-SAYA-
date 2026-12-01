'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ContentRecord } from '@/lib/admin/content-schema'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'

type Category = string
type GalleryImage = {
  src: string
  alt: string
  title: string
  category: Exclude<Category, 'Semua'>
  note: string
  layout: 'masonry-featured' | 'masonry-tall' | 'masonry-wide' | 'masonry-standard'
}

const images: GalleryImage[] = [
  { src: '/images/gym-activity.jpg', alt: 'Ahli kelab berkumpul di dalam ruang gimnasium UMSKAL', title: 'Komuniti di ruang latihan', category: 'Aktiviti', note: 'Foto ahli kelab di dalam ruang gimnasium.', layout: 'masonry-featured' },
  { src: '/images/gym-facility.jpeg', alt: 'Ruang gimnasium UMSKAL dengan peralatan latihan beban', title: 'Ruang dan peralatan gimnasium', category: 'Gimnasium', note: 'Dokumentasi ruang latihan Gimnasium UMSKAL.', layout: 'masonry-tall' },
  { src: '/images/umskal-gym-1.jpeg', alt: 'Rak dumbbell dan plat beban di Gimnasium UMSKAL', title: 'Rak dumbbell', category: 'Gimnasium', note: 'Rak dumbbell dan plat beban di dalam gimnasium.', layout: 'masonry-standard' },
  { src: '/images/umskal-gym-2.jpeg', alt: 'Mesin latihan dan bangku di Gimnasium UMSKAL', title: 'Mesin dan bangku latihan', category: 'Gimnasium', note: 'Mesin latihan dan bangku di dalam gimnasium.', layout: 'masonry-wide' },
  { src: '/images/umskal-gym-3.jpeg', alt: 'Pandangan ruang Gimnasium UMSKAL dengan peralatan latihan', title: 'Ruang latihan', category: 'Gimnasium', note: 'Pandangan ruang latihan dan peralatan gimnasium.', layout: 'masonry-standard' },
  { src: '/images/umskal-gym-4.jpeg', alt: 'Beberapa mesin latihan di ruang Gimnasium UMSKAL', title: 'Stesen mesin latihan', category: 'Gimnasium', note: 'Peralatan latihan yang dirakam di pusat gimnasium.', layout: 'masonry-tall' },
  { src: '/images/umskal-gym-5.jpeg', alt: 'Rak barbell dan mesin kabel di Gimnasium UMSKAL', title: 'Ruang latihan beban', category: 'Gimnasium', note: 'Bangku dan peralatan latihan beban.', layout: 'masonry-standard' },
  { src: '/images/umskal-gym-6.jpeg', alt: 'Mesin latihan kaki dan plat beban di Gimnasium UMSKAL', title: 'Latihan di gimnasium', category: 'Gimnasium', note: 'Dokumentasi aktiviti ahli di ruang gimnasium.', layout: 'masonry-wide' },
  { src: '/images/umskal-gym-7.jpeg', alt: 'Ruang angkat berat dan bangku latihan di Gimnasium UMSKAL', title: 'Peralatan latihan', category: 'Gimnasium', note: 'Bangku dan mesin latihan di pusat gimnasium.', layout: 'masonry-standard' },
  { src: '/images/fitness-centre.jpg', alt: 'Bola senaman, kettlebell, medicine ball, step platform, tikar dan dinding cermin di Pusat Kecergasan UMSKAL', title: 'Pusat Kecergasan UMSKAL', category: 'Pusat Kecergasan', note: 'Foto asal ruang Pusat Kecergasan dan peralatan yang kelihatan.', layout: 'masonry-featured' },
  { src: '/images/fit-together-1.jpg', alt: 'Peserta berkumpul di luar Bilik Gimnasium UMSKAL dengan peralatan latihan', title: 'Fit Together, Clean Together', category: 'Aktiviti', note: 'Foto dokumentasi program Fit Together, Clean Together.', layout: 'masonry-wide' },
  { src: '/images/fit-together-4.jpg', alt: 'Ruang gimnasium dengan peralatan senaman dan peserta program', title: 'Fit Together, Clean Together', category: 'Aktiviti', note: 'Foto dokumentasi program Fit Together, Clean Together.', layout: 'masonry-standard' },
  { src: '/images/fit-together-2.jpg', alt: 'Peserta berada bersama peralatan gimnasium di ruang aktiviti', title: 'Fit Together, Clean Together', category: 'Aktiviti', note: 'Foto dokumentasi program Fit Together, Clean Together.', layout: 'masonry-standard' },
  { src: '/images/challenge-glow-up-3.jpeg', alt: 'Peserta Challenge Glow Up berkumpul untuk sesi bergambar', title: 'Challenge Glow Up 2026', category: 'Aktiviti', note: 'Foto daripada galeri Challenge Glow Up 2026.', layout: 'masonry-tall' },
  { src: '/images/challenge-glow-up-1.jpeg', alt: 'Peserta Challenge Glow Up berada di dalam gimnasium', title: 'Challenge Glow Up 2026', category: 'Aktiviti', note: 'Foto daripada galeri Challenge Glow Up 2026.', layout: 'masonry-standard' },
  { src: '/images/challenge-glow-up-2.jpeg', alt: 'Dua peserta bergambar di hadapan paparan Challenge Glow Up 2026', title: 'Challenge Glow Up 2026', category: 'Aktiviti', note: 'Foto daripada galeri Challenge Glow Up 2026.', layout: 'masonry-wide' },
  { src: '/images/club-meeting.jpeg', alt: 'Ahli kelab berkumpul di sekeliling meja untuk sesi perbincangan', title: 'Perbincangan kelab', category: 'Mesyuarat', note: 'Dokumentasi sesi perbincangan bersama ahli kelab.', layout: 'masonry-wide' },
  { src: '/images/club-visit.jpeg', alt: 'Sekumpulan ahli bergambar bersama di ruang gimnasium', title: 'Kunjungan ke ruang kecergasan', category: 'Lawatan', note: 'Foto bertarikh 28 November 2025 berdasarkan nama fail asal.', layout: 'masonry-standard' },
]

const filters: Category[] = ['Semua', 'Gimnasium', 'Pusat Kecergasan', 'Aktiviti', 'Mesyuarat', 'Lawatan']

function mergeGalleryImages(records: ContentRecord[]) {
  const merged = [...images]
  const existingSources = new Set(images.map((image) => image.src))

  for (const record of records) {
    const src = typeof record.image_url === 'string' ? record.image_url : ''
    if (!src || existingSources.has(src)) continue
    existingSources.add(src)
    const title = typeof record.title === 'string' && record.title ? record.title : 'Foto kelab'
    const category = typeof record.category === 'string' && record.category ? record.category : 'Aktiviti'
    const description = typeof record.description === 'string' ? record.description : ''
    merged.push({
      src,
      alt: description || title,
      title,
      category,
      note: description || `Foto daripada galeri ${category.toLocaleLowerCase('ms')}.`,
      layout: 'masonry-standard',
    })
  }

  return merged
}

export function PhotoGallery({ imagesFromDatabase = [] }: { imagesFromDatabase?: ContentRecord[] }) {
  const [filter, setFilter] = useState<Category>('Semua')
  const [activeImage, setActiveImage] = useState<GalleryImage | null>(null)
  const lastTriggerRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousButtonRef = useRef<HTMLButtonElement>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const allImages = useMemo(() => mergeGalleryImages(imagesFromDatabase), [imagesFromDatabase])
  const categories = useMemo(() => [...new Set([...filters, ...allImages.map((image) => image.category)])], [allImages])
  const visibleImages = useMemo(() => filter === 'Semua' ? allImages : allImages.filter((image) => image.category === filter), [allImages, filter])
  const activeIndex = activeImage ? visibleImages.findIndex((image) => image.src === activeImage.src) : -1

  useEffect(() => {
    if (!activeImage) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveImage(null)
      if (event.key === 'ArrowRight') setActiveImage(visibleImages[(activeIndex + 1) % visibleImages.length])
      if (event.key === 'ArrowLeft') setActiveImage(visibleImages[(activeIndex - 1 + visibleImages.length) % visibleImages.length])
      if (event.key === 'Tab') {
        const focusable = [closeButtonRef.current, previousButtonRef.current, nextButtonRef.current].filter((element): element is HTMLButtonElement => element !== null)
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeydown)
    return () => {
      window.removeEventListener('keydown', handleKeydown)
      document.body.style.overflow = previousOverflow
      lastTriggerRef.current?.focus()
    }
  }, [activeImage, activeIndex, visibleImages])

  const showAdjacent = (direction: -1 | 1) => {
    const nextIndex = (activeIndex + direction + visibleImages.length) % visibleImages.length
    setActiveImage(visibleImages[nextIndex])
  }

  return (
    <section className="section gallery-section" id="galeri" aria-labelledby="gallery-title">
      <div className="section-shell">
        <div className="section-heading section-heading-light gallery-heading">
          <h2 id="gallery-title">Galeri</h2>
        </div>

        <div className="gallery-filters" role="group" aria-label="Tapis foto mengikut kategori">
          {categories.map((item) => (
            <button key={item} type="button" className={filter === item ? 'is-active' : ''} aria-pressed={filter === item} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>

        <div className="gallery-grid" aria-live="polite">
          {visibleImages.map((image) => (
            <button
              className={`gallery-card ${image.layout}`}
              key={`${image.src}-${image.title}`}
              type="button"
              onClick={(event) => {
                lastTriggerRef.current = event.currentTarget
                setActiveImage(image)
              }}
              aria-label={`Besarkan foto: ${image.title}`}
            >
              <span className="gallery-image-wrap">
                <Image src={image.src} alt={image.alt} fill sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 40vw" className="gallery-image" />
              </span>
              <span className="gallery-card-caption">
                <span><strong>{image.title}</strong></span>
                <span className="gallery-open-icon" aria-hidden="true">↗</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {activeImage && (
        <div className="lightbox-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveImage(null) }}>
          <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title" aria-describedby="lightbox-note">
            <div className="lightbox-toolbar">
              <p id="lightbox-title"><span>{activeImage.category}</span>{activeImage.title}</p>
              <button ref={closeButtonRef} type="button" className="lightbox-close" aria-label="Tutup paparan foto" onClick={() => setActiveImage(null)}><X aria-hidden="true" /></button>
            </div>
            <div className="lightbox-image-area">
              <Image src={activeImage.src} alt={activeImage.alt} fill sizes="100vw" className="lightbox-image" />
              <button ref={previousButtonRef} type="button" className="lightbox-arrow lightbox-prev" aria-label="Foto sebelumnya" onClick={() => showAdjacent(-1)}><ArrowLeft aria-hidden="true" /></button>
              <button ref={nextButtonRef} type="button" className="lightbox-arrow lightbox-next" aria-label="Foto seterusnya" onClick={() => showAdjacent(1)}><ArrowRight aria-hidden="true" /></button>
            </div>
            <p className="lightbox-note" id="lightbox-note">{activeImage.note}</p>
          </div>
        </div>
      )}
    </section>
  )
}
