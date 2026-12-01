import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight, Dumbbell, ShieldCheck, UsersRound } from 'lucide-react'
import { AnnouncementSection } from '@/components/announcement-section'
import { CommunitySection } from '@/components/community-section'
import { FeedbackForm } from '@/components/complaints/feedback-form'
import { FacilitiesSection } from '@/components/facilities-section'
import { BmiCalculator } from '@/components/bmi-calculator'
import { OrganizationSection } from '@/components/organization-section'
import { PhotoGallery } from '@/components/photo-gallery'
import { ProgramShowcase } from '@/components/program-showcase'
import { SiteHeader } from '@/components/site-header'
import { getPublishedContent } from '@/lib/supabase/content'

const missions = [
  'Menyediakan kemudahan dan peralatan gimnasium berkualiti tinggi dan terkini.',
  'Memperkasakan ahli melalui program senaman tersusun untuk mencapai kecergasan optimum.',
  'Menggalakkan amalan gaya hidup sihat menyeluruh (fizikal dan pemakanan seimbang).',
  'Membina komuniti kelab yang kondusif dan inklusif melalui aktiviti sosial dan keakraban.',
  'Menganjurkan cabaran kecergasan berkala untuk mengekalkan motivasi dan menyokong pencapaian matlamat peribadi.',
]

const priorities = [
  {
    number: '01',
    title: 'Fasiliti & peralatan',
    icon: Dumbbell,
    items: [
      { number: '01', title: 'Peralatan terjaga', description: 'Penambahbaikan dan penyelenggaraan peralatan gimnasium.' },
      { number: '03', title: 'Keperluan latihan', description: 'Penambahan peralatan yang bersesuaian mengikut keperluan.' },
    ],
  },
  {
    number: '02',
    title: 'Ruang yang selamat',
    icon: ShieldCheck,
    items: [
      { number: '02', title: 'Ruang yang selamat', description: 'Persekitaran latihan yang bersih dan selamat untuk komuniti.' }
    ],
  },
  {
    number: '03',
    title: 'Program & komuniti',
    icon: UsersRound,
    items: [
      { number: '04', title: 'Aktiviti kecergasan', description: 'Perancangan aktiviti kecergasan untuk menggalakkan penyertaan.' },
      { number: '05', title: 'Jaringan komuniti', description: 'Pembangunan kerjasama dan peluang penajaan.' },
      { number: '06', title: 'Bimbingan kecergasan', description: 'Penerokaan program bimbingan kecergasan untuk ahli.' },
    ],
  },
]

export const dynamic = 'force-dynamic'

export default async function Page() {
  const [programs, announcements, leadership, portfolios, gallery, facilities, settings] = await Promise.all([
    getPublishedContent('programs'),
    getPublishedContent('announcements'),
    getPublishedContent('leadership'),
    getPublishedContent('portfolios'),
    getPublishedContent('gallery'),
    getPublishedContent('facilities'),
    getPublishedContent('site_settings'),
  ])
  const siteSettings = Object.fromEntries(
    settings.map((setting) => [String(setting.setting_key ?? ''), String(setting.setting_value ?? '')]),
  )

  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="utama" aria-labelledby="hero-title">
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gym%203-PVNpkhRjNFBfKPZpg7f38gKspPRoSs.jpeg"
            alt="Ruang gimnasium UMSKAL dengan lantai hijau, bangku latihan dan rak beban"
            fill
            priority
            sizes="100vw"
            className="hero-image"
          />
          <div className="hero-scrim" />
          <div className="hero-content">
            <p className="hero-university">
              UNIVERSITI MALAYSIA SABAH
              <span>KAMPUS ANTARABANGSA LABUAN</span>
            </p>
            <h1 id="hero-title">
              <span>KELAB GIMNASIUM</span>
              <span>UMSKAL</span>
            </h1>
            <p className="hero-motto">PUSH YOUR LIMIT !!!</p>
            <p className="hero-values">Kekuatan. Disiplin. Kebersamaan.</p>
            <div className="hero-actions">
              <Link className="button button-ghost" href="#fasiliti">
                TEROKAI FASILITI <ArrowDown aria-hidden="true" />
              </Link>
            </div>
          </div>
          <a className="scroll-cue" href="#fasiliti" aria-label="Tatal ke fasiliti"><ArrowDown aria-hidden="true" /></a>
        </section>

        <FacilitiesSection facilitiesFromDatabase={facilities} />
        <BmiCalculator />
        <AnnouncementSection announcements={announcements} />

        <section className="section about-section" id="tentang" aria-labelledby="about-title">
          <div className="section-shell">
            <div className="about-intro">
              <div>
                <h2 id="about-title">Tentang Kami</h2>
              </div>
              <p className="about-copy">{siteSettings.about_description || 'Kelab Gimnasium UMSKAL merupakan sebuah kelab mahasiswa di Universiti Malaysia Sabah, Kampus Antarabangsa Labuan yang memberi tumpuan kepada pembangunan kecergasan fizikal, amalan gaya hidup sihat serta pengukuhan hubungan antara mahasiswa melalui aktiviti sukan dan kecergasan.'}</p>
            </div>
            <div className="pillar-grid">
              <article className="pillar-card">
                <Dumbbell aria-hidden="true" />
                <h3>Kecergasan</h3>
                <p>Menggalakkan amalan gaya hidup aktif dan sihat.</p>
              </article>
              <article className="pillar-card">
                <ShieldCheck aria-hidden="true" />
                <h3>Disiplin</h3>
                <p>Membina komitmen, ketekunan dan semangat untuk memperbaiki diri.</p>
              </article>
              <article className="pillar-card">
                <UsersRound aria-hidden="true" />
                <h3>Komuniti</h3>
                <p>Mengeratkan hubungan mahasiswa melalui minat bersama terhadap kecergasan.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section vision-section" id="visi-misi" aria-labelledby="vision-title">
          <div className="section-shell">
            <div className="section-heading section-heading-light">
              <h2 id="vision-title">Visi &amp; Misi</h2>
            </div>
            <div className="vision-mission-grid">
              <article className="vision-mission-card">
                <h3>Visi</h3>
                <p>{siteSettings.vision_statement || 'Menjadi pusat kecergasan unggul dan pilihan utama pelajar UMSKAL yang komprehensif, untuk meningkatkan kesihatan dan menggalakkan gaya hidup aktif.'}</p>
              </article>
              <article className="vision-mission-card">
                <h3>Misi</h3>
                <ol>
                  {missions.map((mission) => <li key={mission}>{mission}</li>)}
                </ol>
              </article>
            </div>
          </div>
        </section>

        <ProgramShowcase programsFromDatabase={programs} />
        <OrganizationSection leadershipRecords={leadership} portfolioRecords={portfolios} session={siteSettings.organization_session} />

        <section className="section direction-section" id="hala-tuju" aria-labelledby="direction-title">
          <div className="section-shell">
            <div className="direction-intro">
              <div className="section-heading">
                <h2 id="direction-title">Hala Tuju Kelab</h2>
              </div>
              <p className="direction-disclaimer">Perancangan masa hadapan</p>
            </div>
            <div className="priorities-grid">
              {priorities.map(({ number, title, icon: Icon, items }) => (
                <article className="priority-card" key={number}>
                  <div className="priority-meta"><Icon aria-hidden="true" /></div>
                  <h3>{title}</h3>
                  <ul>
                    {items.map((item) => (
                      <li className="priority-item" key={item.number}>
                        <div><strong>{item.title}</strong><p>{item.description}</p></div>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <PhotoGallery imagesFromDatabase={gallery} />
        <section className="section feedback-section" id="aduan" aria-labelledby="feedback-title">
          <div className="section-shell"><FeedbackForm /></div>
        </section>
        <CommunitySection />
      </main>

      {siteSettings.site_notice && (
        <aside className="public-site-notice" aria-label="Makluman website">{siteSettings.site_notice}</aside>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SportsOrganization',
            name: 'Kelab Gimnasium UMSKAL',
            url: 'https://kelab-gim.vercel.app/',
            description: 'Kelab kecergasan mahasiswa Universiti Malaysia Sabah, Kampus Antarabangsa Labuan.',
            logo: 'https://kelab-gim.vercel.app/images/club-logo-white.png',
            sameAs: [
              'https://www.instagram.com/gymumskal/',
              'https://www.tiktok.com/@gym.umskal',
            ],
          }),
        }}
      />
      <footer className="site-footer">
        <div className="footer-main">
          <Link className="footer-brand" href="#utama" aria-label="Kelab Gimnasium UMSKAL, ke halaman utama">
            <span className="footer-logo-wrap">
              <Image src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/LOGO%20GYM%20USMKAL%20VERSI%20PUTIH-Mj8BkQVKIWnvpQ5Ax9xB7oNqdaX30U.png" alt="Logo putih Kelab Gimnasium UMSKAL" fill sizes="90px" />
            </span>
            <span className="footer-brand-copy">
              <strong>Kelab Gimnasium UMSKAL</strong>
              <span>Universiti Malaysia Sabah<br />Kampus Antarabangsa Labuan</span>
            </span>
          </Link>
          <nav className="footer-links" aria-label="Pautan pantas footer">
            <Link href="#tentang">Tentang Kami</Link>
            <Link href="#organisasi">Organisasi</Link>
            <Link href="#fasiliti">Fasiliti</Link>
            <Link href="#aktiviti">Aktiviti</Link>
            <Link href="#galeri">Galeri</Link>
            <Link href="#aduan">Aduan &amp; Maklum Balas</Link>
            <Link href="#komuniti">Komuniti</Link>
            <Link href="/polisi-privasi">Notis Privasi</Link>
          </nav>
          <div className="footer-social">
            <a href="https://chat.whatsapp.com/GcdvhkDnaufJdtrQHqPZwD" target="_blank" rel="noopener noreferrer">Komuniti WhatsApp <ArrowUpRight aria-hidden="true" /></a>
            <a href="https://www.instagram.com/gymumskal/" target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight aria-hidden="true" /></a>
            <a href="https://www.tiktok.com/@gym.umskal" target="_blank" rel="noopener noreferrer">TikTok <ArrowUpRight aria-hidden="true" /></a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 KELAB GIMNASIUM UMSKAL</span>
          <div className="developer-credit">
            <span>Website &amp; System Developed by</span>
            <strong>ABDUL SHAHID BIN ABDUL MUHAIMIN</strong>
            <span>PRESIDEN KELAB GIMNASIUM UMSKAL SESI 2025/2026</span>
          </div>
        </div>
      </footer>
    </>
  )
}
