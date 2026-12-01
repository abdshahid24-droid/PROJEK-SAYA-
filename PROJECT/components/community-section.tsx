import { ArrowUpRight } from 'lucide-react'

const socialLinks = [
  { label: 'WhatsApp', href: 'https://chat.whatsapp.com/GcdvhkDnaufJdtrQHqPZwD', primary: true },
  { label: 'Instagram', href: 'https://www.instagram.com/gymumskal/', primary: false },
  { label: 'TikTok', href: 'https://www.tiktok.com/@gym.umskal', primary: false },
]

export function CommunitySection() {
  return (
    <section className="community-section" id="komuniti" aria-labelledby="community-title">
      <div className="community-shell">
        <div className="community-copy">
          <p className="eyebrow"><span className="eyebrow-mark" /> KOMUNITI KITA</p>
          <h2 id="community-title">KOMUNITI KITA.<br /><span>KEKUATAN KITA.</span></h2>
          <p>Jadilah sebahagian daripada komuniti yang berkembang bersama melalui kecergasan, disiplin dan semangat kebersamaan.</p>
        </div>
        <div className="community-actions" aria-label="Saluran rasmi Kelab Gimnasium UMSKAL">
          {socialLinks.map((link) => (
            <a className={`community-link${link.primary ? ' community-link-primary' : ''}`} href={link.href} key={link.label} target="_blank" rel="noopener noreferrer">
              {link.label}<ArrowUpRight aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
