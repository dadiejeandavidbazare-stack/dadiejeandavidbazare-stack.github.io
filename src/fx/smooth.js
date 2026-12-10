// Défilement fluide (Lenis) synchronisé avec GSAP ScrollTrigger.
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { env } from '../hooks/env.js'
import { store, measure, anchorY } from './journey.js'

gsap.registerPlugin(ScrollTrigger)

let lenis = null
// point d'arrivée de chaque section (progression dans la zone) pour la navigation
const ARRIVE = { about: 0.5, stack: 0.62, exp: 0.93, projects: 0 }

export function scrollToId(id, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  measure()
  const zone = el.dataset.zone
  const pinned = zone && store.boxes[zone] && store.boxes[zone].height > store.vh * 1.2
  const y = pinned ? anchorY(zone, ARRIVE[id] || 0) : el.getBoundingClientRect().top + window.scrollY - (id === 'top' ? 0 : 10)
  if (lenis) lenis.scrollTo(y, { immediate, duration: 1.4 })
  else window.scrollTo(0, y)
}
export const pauseScroll = () => { lenis?.stop(); document.documentElement.style.overflow = 'hidden' }
export const resumeScroll = () => { lenis?.start(); document.documentElement.style.overflow = '' }

export function startSmooth() {
  const upd = () => { store.y = window.scrollY }
  window.addEventListener('scroll', upd, { passive: true })
  let tick = null
  if (env.mode !== 'flat') {
    lenis = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 0.95 })
    lenis.on('scroll', () => { upd(); ScrollTrigger.update() })
    tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }
  const onRefresh = () => { measure(); upd() }
  ScrollTrigger.addEventListener('refresh', onRefresh)
  const ro = new ResizeObserver(() => measure())
  ro.observe(document.body)
  onRefresh()

  // liens internes : défilement fluide vers le bon moment de la section, focus pour le clavier
  const click = (e) => {
    const a = e.target.closest?.('a[href^="#"]')
    if (!a) return
    const id = a.getAttribute('href').slice(1)
    if (!document.getElementById(id)) return
    e.preventDefault()
    scrollToId(id)
    const el = document.getElementById(id)
    el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true })
    history.replaceState(null, '', '#' + id)
  }
  document.addEventListener('click', click)
  if (location.hash) setTimeout(() => scrollToId(location.hash.slice(1), true), 400)

  return () => {
    window.removeEventListener('scroll', upd); document.removeEventListener('click', click)
    ScrollTrigger.removeEventListener('refresh', onRefresh); ro.disconnect()
    if (tick) gsap.ticker.remove(tick)
    lenis?.destroy(); lenis = null
  }
}
export { gsap, ScrollTrigger }
