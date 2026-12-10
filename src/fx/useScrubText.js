// Animations GSAP liées au défilement (scrub) : titres, paragraphes et cartes glissent en place.
// L'opacité n'est jamais animée : le texte reste lisible à chaque instant.
import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './smooth.js'
import { env } from '../hooks/env.js'

export function useScrubText(lang) {
  useEffect(() => {
    if (env.mode === 'flat') return
    const ctx = gsap.context(() => {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const pieces = el.querySelectorAll('.piece')
        gsap.fromTo(pieces.length ? pieces : el,
          { yPercent: 28, rotateX: -35 },
          { yPercent: 0, rotateX: 0, ease: 'power2.out', stagger: { amount: 0.5 },
            scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 45%', scrub: 0.4 } })
      })
      const lite = env.mode === 'lite'
      document.querySelectorAll('[data-step]').forEach((el, i) => {
        gsap.fromTo(el,
          { y: lite ? 20 : 46 + (i % 2) * 22, '--p': 0 },
          { y: 0, '--p': 1, ease: 'power1.out', scrollTrigger: { trigger: el, start: 'top 96%', end: 'top 58%', scrub: 0.5 } })
      })
      // le hero glisse vers le haut quand la galaxie se contracte
      gsap.to('.hero-inner', { y: -60, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: () => '+=' + innerHeight * 0.55, scrub: true, invalidateOnRefresh: true } })
    })
    const id = setTimeout(() => ScrollTrigger.refresh(), 60)
    return () => { clearTimeout(id); ctx.revert() }
  }, [lang])
}
