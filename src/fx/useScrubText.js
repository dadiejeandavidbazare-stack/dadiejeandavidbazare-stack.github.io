// Animations GSAP liées au défilement : titres lettre par lettre, paragraphes mot par mot,
// éléments « data-step » qui apparaissent un par un dans les sections épinglées.
import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './smooth.js'
import { env } from '../hooks/env.js'

export function useScrubText(lang) {
  useEffect(() => {
    if (env.mode === 'flat') return
    const ctx = gsap.context(() => {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const pieces = el.querySelectorAll('.piece')
        const zone = el.closest('[data-zone]')
        gsap.fromTo(pieces.length ? pieces : el,
          { opacity: 0.06, yPercent: 60, rotateX: -50 },
          { opacity: 1, yPercent: 0, rotateX: 0, ease: 'power2.out', stagger: { amount: 0.6 },
            scrollTrigger: { trigger: zone || el, start: zone ? 'top 75%' : 'top 92%', end: zone ? 'top top' : 'top 55%', scrub: 0.4 } })
      })
      document.querySelectorAll('[data-zone]').forEach((zone) => {
        const steps = zone.querySelectorAll('[data-step]')
        if (!steps.length) return
        const pinned = env.mode === 'full' || zone.offsetHeight > innerHeight * 1.2
        const tl = gsap.timeline({ scrollTrigger: pinned
          ? { trigger: zone, start: 'top 35%', end: 'bottom bottom', scrub: 0.5 }
          : { trigger: zone, start: 'top 70%', end: 'bottom 90%', scrub: 0.5 } })
        steps.forEach((s, i) => tl.fromTo(s, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, i))
        tl.to({}, { duration: 1.2 }) // temps de lecture avant de quitter la section
      })
      // le hero s'efface quand la galaxie se contracte
      gsap.to('.hero-inner', { opacity: 0, y: -80, ease: 'none', scrollTrigger: { trigger: '#top', start: 'top top', end: () => '+=' + innerHeight * 0.55, scrub: true, invalidateOnRefresh: true } })
    })
    const id = setTimeout(() => ScrollTrigger.refresh(), 60)
    return () => { clearTimeout(id); ctx.revert() }
  }, [lang])
}
