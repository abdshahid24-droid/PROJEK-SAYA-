'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'

const links = [
  { label: 'Utama', href: '#utama' },
  { label: 'Tentang Kami', href: '#tentang' },
  { label: 'Organisasi', href: '#organisasi' },
  { label: 'Fasiliti', href: '#fasiliti' },
  { label: 'Aktiviti', href: '#aktiviti' },
  { label: 'Galeri', href: '#galeri' },
  { label: 'Aduan', href: '#aduan' },
  { label: 'Komuniti', href: '#komuniti' },
]

export function SiteHeader({ homePage = true }: { homePage?: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!menuOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setMenuOpen(false)
      menuButtonRef.current?.focus()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  const navigateToSection = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault()
    setMenuOpen(false)
    window.history.pushState(null, '', href)
    document.querySelector<HTMLElement>(href)?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link
          className="brand-lockup"
          href={homePage ? '#utama' : '/#utama'}
          aria-label="Kelab Gimnasium UMSKAL, ke halaman utama"
          onClick={homePage ? (event) => navigateToSection(event, '#utama') : () => setMenuOpen(false)}
        >
          <span className="brand-logo-wrap">
            <Image src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/LOGO%20GYM%20USMKAL%20VERSI%20PUTIH-Mj8BkQVKIWnvpQ5Ax9xB7oNqdaX30U.png" alt="Logo putih Kelab Gimnasium UMSKAL" fill sizes="72px" priority />
          </span>
          <span className="brand-copy">
            <strong>GYM UMSKAL</strong>
          </span>
        </Link>

        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <nav id="primary-navigation" className={`primary-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Navigasi utama">
          {links.map((link) => (
            <Link
              key={link.href}
              href={homePage ? link.href : `/${link.href}`}
              onClick={(event) => homePage ? navigateToSection(event, link.href) : setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a className="nav-booking" href="https://script.google.com/macros/s/AKfycbx-Ywr7mbhF531pqd2b2FBySXvrc2YsqPG4V7obPHxiSs-0KoEl8sDsybz9BvgXqjIo/exec" target="_blank" rel="noopener noreferrer">
            TEMPAH PUSAT KECERGASAN <ArrowUpRight aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  )
}
