'use client'

import { useEffect } from 'react'

export function ScrollReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return

    const targets = document.querySelectorAll<HTMLElement>(
      'main section .section-shell, main section .facilities-shell, main section .community-shell, .facility-card, .pillar-card, .vision-mission-card, .program-card, .priority-card, .gallery-card, .feedback-form',
    )
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' })

    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return null
}
