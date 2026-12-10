// Le récit au défilement (scrub) : tout avance et recule avec la molette ou le doigt.
//  data-reveal : titre de chapitre, lettre par lettre
//  data-wipe   : texte qui se dévoile de gauche à droite
//  data-slide  : bloc qui glisse en place (left | right | up)
//  data-count  : chiffre qui compte jusqu'à sa valeur
// L'opacité n'est jamais animée. Sans animations (env « flat »), tout est affiché d'emblée.
import { useEffect } from 'react'
import { gsap, ScrollTrigger } from './smooth.js'
import { env } from '../hooks/env.js'

const FROM = {
  left: { x: -140, y: 0 },
  right: { x: 140, y: 0 },
  up: { x: 0, y: 90 },
}
const HIDDEN = 'inset(-20% 100% -20% -2%)'
const SHOWN = 'inset(-20% -2% -20% -2%)'

// anime un élément à la position `at` d'une chronologie
function step(tl, el, at) {
  const lite = env.mode === 'lite'
  if (el.hasAttribute('data-reveal')) {
    const pieces = el.querySelectorAll('.piece')
    tl.fromTo(pieces, { yPercent: 115, rotate: 8 }, { yPercent: 0, rotate: 0, duration: 0.6, ease: 'power2.out', stagger: { amount: 0.5 } }, at)
    const num = el.querySelector('.sec-num')
    if (num) tl.fromTo(num, { x: -90 }, { x: 0, duration: 0.8, ease: 'power2.out' }, at)
  } else if (el.hasAttribute('data-wipe')) {
    tl.fromTo(el, { clipPath: HIDDEN, x: -28 }, { clipPath: SHOWN, x: 0, duration: 1, ease: 'none' }, at)
  } else if (el.hasAttribute('data-slide')) {
    const f = FROM[el.dataset.slide] || FROM.up
    // sur écran étroit, les glissements latéraux sont courts
    tl.fromTo(el, { x: lite ? f.x * 0.35 : f.x, y: lite ? f.y * 0.4 : f.y, '--p': 0 }, { x: 0, y: 0, '--p': 1, duration: 1, ease: 'power2.out' }, at)
  }
  el.querySelectorAll('[data-count]').forEach((n) => count(tl, n, at + 0.15))
}

function count(tl, node, at) {
  const to = +node.dataset.count, v = { n: 0 }
  node.textContent = '0'
  tl.to(v, { n: to, duration: 1, ease: 'power1.out', onUpdate: () => { node.textContent = Math.round(v.n) } }, at)
}

const ITEMS = '[data-reveal],[data-wipe],[data-slide]'

export function useScrubText(lang, deck) {
  useEffect(() => {
    if (env.mode === 'flat') return
    const ctx = gsap.context(() => {
      // sections épinglées (ordinateur) : une seule chronologie, les éléments arrivent l'un après l'autre
      const pinned = env.mode === 'full' ? [...document.querySelectorAll('.zone.about, .zone.stack')] : []
      pinned.forEach((zone) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: zone, start: 'top 75%', end: 'bottom bottom', scrub: 0.4 } })
        zone.querySelectorAll(ITEMS).forEach((el, i) => step(tl, el, i * 0.55))
        tl.to({}, { duration: 0.6 }) // temps de lecture avant de quitter la section
      })
      // ailleurs : chaque élément suit sa propre entrée dans l'écran
      document.querySelectorAll(ITEMS).forEach((el) => {
        if (pinned.some((z) => z.contains(el)) || el.closest('.projects.deck .deck-stage')) return
        const tl = gsap.timeline({ scrollTrigger: { trigger: el.parentElement, start: 'clamp(top 92%)', end: 'clamp(top 48%)', scrub: 0.4 } })
        const order = [...el.parentElement.children].indexOf(el)
        step(tl, el, Math.max(0, order) * 0.18)
      })

      // projets en pile : chaque fiche monte et recouvre la précédente
      const sec = document.querySelector('.projects.deck')
      if (sec) {
        const slots = gsap.utils.toArray('.deck-stage .slot', sec)
        gsap.fromTo(slots[0], { x: () => innerWidth * 0.6 },
          { x: 0, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top top', scrub: 0.4, invalidateOnRefresh: true } })
        const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true } })
        slots.slice(1).forEach((s, k) => {
          const at = k * 1.2
          tl.fromTo(s, { y: () => innerHeight }, { y: 0, duration: 1, ease: 'power2.out' }, at)
          tl.fromTo(s.querySelector('.cover-in'), { xPercent: -45 }, { xPercent: 0, duration: 1.1, ease: 'power2.out' }, at + 0.1)
          slots.slice(0, k + 1).forEach((prev, j) => tl.to(prev, { y: -(k + 1 - j) * 14, duration: 1, ease: 'none' }, at))
          // la fiche entièrement recouverte n'est plus dessinée (seul son bord dépasse)
          tl.set(slots[k].querySelectorAll('.cover, .proj-body'), { visibility: 'hidden' }, at + 1)
          s.querySelectorAll('[data-count]').forEach((n) => count(tl, n, at + 0.35))
        })
        tl.to({}, { duration: 0.4 })
      }

      // accueil : le texte s'envole et laisse la scène 3D se transformer
      if (env.mode === 'full') {
        const hero = { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true }
        gsap.fromTo('.hero-inner', { y: 0 }, { y: () => -innerHeight * 0.92, ease: 'power1.in', scrollTrigger: hero })
        gsap.fromTo('.hero .name', { scale: 1 }, { scale: 1.22, transformOrigin: '0% 50%', ease: 'none', scrollTrigger: hero })
        gsap.fromTo('.hero-inner', { '--grow': '0px' }, { '--grow': () => `${document.querySelector('.hero .name').offsetHeight * 0.11}px`, ease: 'none', scrollTrigger: hero })
      }
    })
    const id = setTimeout(() => ScrollTrigger.refresh(), 60)
    return () => {
      clearTimeout(id); ctx.revert()
      document.querySelectorAll('[data-count]').forEach((n) => { n.textContent = n.dataset.count })
    }
  }, [lang, deck])
}
