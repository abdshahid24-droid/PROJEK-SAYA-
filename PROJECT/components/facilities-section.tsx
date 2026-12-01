import Image from 'next/image'
import type { ContentRecord } from '@/lib/admin/content-schema'

type Facility = {
  number: string
  name: string
  category: string
  description: string
  photos: { src: string; alt: string }[]
  databaseDescription?: string
  operatingHours?: string
  location?: string
}

const facilities: Facility[] = [
  {
    number: '01',
    name: 'Pusat Gimnasium UMSKAL',
    category: 'GIMNASIUM',
    description: '',
    photos: [
      { src: '/images/gym-facility.jpeg', alt: 'Ruang gimnasium UMSKAL dengan peralatan latihan beban' },
      { src: '/images/umskal-gym-1.jpeg', alt: 'Rak dumbbell dan plat beban di Gimnasium UMSKAL' },
      { src: '/images/umskal-gym-4.jpeg', alt: 'Beberapa mesin latihan di ruang gimnasium UMSKAL' }
    ],
  },
  {
    number: '02',
    name: 'Pusat Kecergasan UMSKAL',
    category: 'PUSAT KECERGASAN',
    description: '',
    photos: [
      { src: '/images/fitness-centre.jpg', alt: 'Bola senaman, kettlebell, medicine ball, step platform, tikar dan dinding cermin di Pusat Kecergasan UMSKAL' },
    ],
  },
]

function mergeFacilities(records: ContentRecord[]) {
  const matchedIds = new Set<string>()
  const merged = facilities.map((facility, index) => {
    const record = records.find((item) => {
      const name = String(item.name ?? '').toLocaleLowerCase('ms')
      const matches = index === 0
        ? name.includes('gimnasium') && !name.includes('kecergasan')
        : name.includes('kecergasan')
      return matches || name === facility.name.toLocaleLowerCase('ms')
    })
    if (record) matchedIds.add(record.id)
    const imageUrl = typeof record?.image_url === 'string' ? record.image_url : ''
    const photos = imageUrl && !facility.photos.some((photo) => photo.src === imageUrl)
      ? [...facility.photos, { src: imageUrl, alt: `Foto ${facility.name}` }]
      : facility.photos

    return {
      ...facility,
      photos,
      databaseDescription: typeof record?.description === 'string' ? record.description : undefined,
      operatingHours: typeof record?.operating_hours === 'string' ? record.operating_hours : undefined,
      location: typeof record?.location === 'string' ? record.location : undefined,
    }
  })

  for (const record of records) {
    if (matchedIds.has(record.id)) continue
    const name = String(record.name ?? '').trim()
    if (!name) continue
    const imageUrl = typeof record.image_url === 'string' ? record.image_url : ''
    merged.push({
      number: String(merged.length + 1).padStart(2, '0'),
      name,
      category: 'FASILITI',
      description: '',
      photos: imageUrl ? [{ src: imageUrl, alt: `Foto ${name}` }] : [],
      databaseDescription: typeof record.description === 'string' ? record.description : undefined,
      operatingHours: typeof record.operating_hours === 'string' ? record.operating_hours : undefined,
      location: typeof record.location === 'string' ? record.location : undefined,
    })
  }

  return merged
}

export function FacilitiesSection({ facilitiesFromDatabase = [] }: { facilitiesFromDatabase?: ContentRecord[] }) {
  const visibleFacilities = mergeFacilities(facilitiesFromDatabase)
  return (
    <section className="facilities-section" id="fasiliti" aria-labelledby="facilities-title">
      <div className="facilities-shell">
        <div className="facilities-heading">
          <h2 id="facilities-title">Fasiliti Kami</h2>
        </div>

        <div className="facilities-grid">
          {visibleFacilities.map((facility) => (
            <article className={`facility-card${facility.photos.length === 1 ? ' facility-card-single' : ''}`} key={facility.number}>
              <div className="facility-card-heading">
                <h3>{facility.name}</h3>
              </div>
              <div className={`facility-gallery facility-gallery-${facility.photos.length}`} aria-label={`Galeri ${facility.name}`}>
                {facility.photos.map((photo, index) => (
                  <figure className={`facility-gallery-photo${index === 0 ? ' facility-gallery-featured' : ''}`} key={photo.src}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 760px) 100vw, 50vw"
                      priority={facility.number === '01' && index === 0}
                    />
                  </figure>
                ))}
              </div>
              <div className="facility-card-content">
                {facility.description && <p>{facility.description}</p>}
                {facility.databaseDescription && facility.databaseDescription !== facility.description && <p>{facility.databaseDescription}</p>}
                {(facility.location || facility.operatingHours) && (
                  <dl className="facility-database-details">
                    {facility.location && <div><dt>Lokasi</dt><dd>{facility.location}</dd></div>}
                    {facility.operatingHours && <div><dt>Waktu operasi</dt><dd>{facility.operatingHours}</dd></div>}
                  </dl>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
