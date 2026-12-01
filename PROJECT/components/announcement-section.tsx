import Image from 'next/image'
import { ArrowUpRight, Megaphone } from 'lucide-react'
import type { ContentRecord } from '@/lib/admin/content-schema'

export function AnnouncementSection({ announcements }: { announcements: ContentRecord[] }) {
  if (!announcements.length) return null

  return (
    <section className="section announcement-section" aria-labelledby="announcements-title">
      <div className="section-shell">
        <div className="section-heading section-heading-light announcement-heading">
          <p className="eyebrow"><span className="eyebrow-mark" /> MAKLUMAN TERKINI</p>
          <h2 id="announcements-title">Hebahan <span>kelab.</span></h2>
          <p>Pengumuman rasmi daripada Kelab Gimnasium UMSKAL.</p>
        </div>
        <div className="announcement-grid">
          {announcements.map((announcement) => {
            const title = String(announcement.title ?? 'Hebahan kelab')
            const imageUrl = typeof announcement.image_url === 'string' ? announcement.image_url : ''
            const rawLinkUrl = typeof announcement.link_url === 'string' ? announcement.link_url : ''
            let linkUrl = ''
            try {
              const parsedLinkUrl = new URL(rawLinkUrl)
              if (parsedLinkUrl.protocol === 'http:' || parsedLinkUrl.protocol === 'https:') linkUrl = rawLinkUrl
            } catch {
              linkUrl = ''
            }
            const content = typeof announcement.content === 'string' ? announcement.content : ''
            return (
              <article className="announcement-card" key={announcement.id}>
                {imageUrl ? (
                  <div className="announcement-image-wrap">
                    <Image src={imageUrl} alt={`Foto: ${title}`} fill sizes="(max-width: 720px) 100vw, 50vw" />
                  </div>
                ) : (
                  <div className="announcement-image-placeholder" aria-hidden="true"><Megaphone /></div>
                )}
                <div className="announcement-copy">
                  <p className="announcement-date">{announcement.created_at ? new Date(announcement.created_at).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Hebahan rasmi'}</p>
                  <h3>{title}</h3>
                  {content && <p>{content}</p>}
                  {linkUrl && (
                    <a href={linkUrl} target="_blank" rel="noopener noreferrer">
                      Maklumat lanjut <ArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
