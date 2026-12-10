import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { projects } from '../data/projects.js'
import { env } from '../hooks/env.js'
import { store, clamp } from '../fx/journey.js'
import { gsap, ScrollTrigger, pauseScroll, resumeScroll } from '../fx/smooth.js'
import { SectionHead, glowMove } from './Reveal.jsx'

// Couverture « data art » générée (déterministe) quand aucun visuel n'est fourni
function Cover({ id, title }) {
  const pts = (() => {
    let s = [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0
    const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
    return Array.from({ length: 26 }, () => [r() * 400, r() * 250, r()])
  })()
  const gid = 'g' + id
  return (
    <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="cover-svg">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#06b6d4" /><stop offset=".55" stopColor="#1d4ed8" /><stop offset="1" stopColor="#7c3aed" /></linearGradient>
        <radialGradient id={gid + 'r'} cx=".7" cy=".3" r=".8"><stop stopColor="#1d4ed8" stopOpacity=".35" /><stop offset="1" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="250" className="cover-bg" /><rect width="400" height="250" fill={`url(#${gid}r)`} />
      {pts.map((a, i) => pts.slice(i + 1).map((b, j) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 85 && <line key={i + '-' + j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`url(#${gid})`} strokeOpacity=".5" />))}
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={1.5 + p[2] * 3.5} fill={`url(#${gid})`} />)}
      <text x="20" y="232" className="cover-title" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="46">{title.split(' ')[0]}</text>
    </svg>
  )
}

function Card({ p, i, onOpen, onFocus, t }) {
  const tilt = (e) => {
    if (env.mode !== 'full') return
    glowMove(e)
    const el = e.currentTarget, r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`)
    el.style.setProperty('--px', `${(-x * 14).toFixed(1)}px`); el.style.setProperty('--py', `${(-y * 10).toFixed(1)}px`)
  }
  const reset = (e) => ['--rx', '--ry', '--px', '--py'].forEach((k) => e.currentTarget.style.removeProperty(k))
  const d = p[t.lang]
  return (
    <button className="card proj" data-cursor={t.projects.cursor} onPointerMove={tilt} onPointerLeave={reset} onClick={() => onOpen(p)} onFocus={(e) => onFocus(e, i)} aria-haspopup="dialog">
      <div className="cover">
        <div className="cover-in">{p.image ? <img src={p.image} alt={p.imageAlt?.[t.lang] || ''} decoding="async" width="800" height="500" /> : <Cover id={p.id} title={d.title} />}</div>
        {p.confidential && <span className="lock mono">internal</span>}
      </div>
      <div className="proj-body">
        <span className="mono label">{d.tag}</span>
        <h3>{d.title}</h3>
        <p>{d.summary}</p>
        <div className="chips">{p.stack.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <span className="more mono">{t.projects.open} <b aria-hidden>→</b></span>
      </div>
    </button>
  )
}

function Modal({ p, onClose, t }) {
  const ref = useRef()
  const d = p[t.lang]
  useEffect(() => {
    const prev = document.activeElement
    ref.current?.focus()
    const key = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', key)
    pauseScroll(); store.focus = 1 // la caméra avance vers le panneau
    const trap = (e) => { // le focus reste dans la boîte de dialogue
      if (e.key !== 'Tab') return
      const f = [...ref.current.querySelectorAll('button,a[href]')]
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', trap)
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('keydown', trap); resumeScroll(); store.focus = 0; prev?.focus?.({ preventScroll: true }) }
  }, [onClose])
  const rows = [['problem', d.problem], ['solution', d.solution], ['result', d.result]]
  return (
    <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="modal card" data-lenis-prevent role="dialog" aria-modal="true" aria-label={d.title} tabIndex={-1} ref={ref}
        initial={{ opacity: 0, scale: 0.72, rotateX: 14, y: 60, transformPerspective: 1200 }} animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0, transformPerspective: 1200 }} exit={{ opacity: 0, scale: 0.88, y: 30 }}
        transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose} aria-label={t.projects.close}>×</button>
        <div className="modal-cover">{p.image ? <img src={p.image} alt={p.imageAlt?.[t.lang] || ''} decoding="async" /> : <Cover id={p.id} title={d.title} />}</div>
        <div className="modal-body">
          <span className="mono label">{d.tag}</span>
          <h3>{d.title}</h3>
          {rows.slice(0, 2).map(([k, v], i) => <div className="case-row" key={k}><span className="mono"><em>0{i + 1}</em> {t.projects[k]}</span><p>{v}</p></div>)}
          <div className="case-row"><span className="mono"><em>03</em> {t.projects.stack}</span><div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div></div>
          <div className="case-row"><span className="mono"><em>04</em> {t.projects.result}</span><p>{d.result}</p></div>
          {p.link && <a className="btn ghost" href={p.link} target="_blank" rel="noopener noreferrer">{t.projects.code} ↗</a>}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const section = useRef(), track = useRef(), dist = useRef(0)
  const tt = { ...t, lang }
  const horizontal = env.mode === 'full'

  // défilement vertical → déplacement horizontal des panneaux, avec profondeur
  useEffect(() => {
    if (!horizontal) return
    const sec = section.current, tr = track.current
    const slots = [...tr.children]
    const place = (p) => {
      const x = -dist.current * p
      gsap.set(tr, { x })
      slots.forEach((s) => {
        const off = clamp((s.offsetLeft + s.offsetWidth / 2 + x - innerWidth / 2) / (innerWidth * 0.6), -1.2, 1.2)
        s.style.transform = `perspective(1400px) rotateY(${(-off * 16).toFixed(2)}deg) translateZ(${(-Math.abs(off) * 90).toFixed(1)}px)`
      })
    }
    const size = () => {
      dist.current = Math.max(0, tr.scrollWidth - sec.clientWidth)
      sec.style.height = `${innerHeight + dist.current * 1.1}px`
    }
    size()
    const st = ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: (s) => place(s.progress), onRefreshInit: size, onRefresh: (s) => place(s.progress) })
    ScrollTrigger.refresh()
    return () => { st.kill(); sec.style.height = ''; gsap.set(tr, { clearProps: 'transform' }) }
  }, [horizontal, lang])

  // clavier : un panneau qui reçoit le focus est amené au centre
  const focusCard = (e, i) => {
    if (!horizontal || !dist.current || !e.currentTarget.matches(':focus-visible')) return
    const s = track.current.children[i]
    const p = clamp((s.offsetLeft + s.offsetWidth / 2 - innerWidth / 2) / dist.current)
    const top = section.current.getBoundingClientRect().top + scrollY
    scrollTo({ top: top + p * (section.current.offsetHeight - innerHeight), behavior: 'instant' })
  }

  return (
    <section id="projects" data-zone="projects" ref={section} className={'projects ' + (horizontal ? 'zone hscroll' : 'sec')}>
      <div className="pin">
        <div className="wrap">
          <SectionHead num="04" label={t.projects.label} title={t.projects.title} />
          <p className="mono hint-line">{t.projects.hint}</p>
        </div>
        <div className="track" ref={track}>
          {projects.map((p, i) => <div className="slot" key={p.id}><Card p={p} i={i} t={tt} onOpen={setOpen} onFocus={focusCard} /></div>)}
        </div>
      </div>
      {createPortal(<AnimatePresence>{open && <Modal p={open} t={tt} onClose={close} />}</AnimatePresence>, document.body)}
    </section>
  )
}
