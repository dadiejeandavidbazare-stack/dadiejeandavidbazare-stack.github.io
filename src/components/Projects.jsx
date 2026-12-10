import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { projects } from '../data/projects.js'
import { Reveal, SectionHead, glowMove } from './Reveal.jsx'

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
      <rect width="400" height="250" fill="#050914" /><rect width="400" height="250" fill={`url(#${gid}r)`} />
      {pts.map((a, i) => pts.slice(i + 1).map((b, j) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 85 && <line key={i + '-' + j} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={`url(#${gid})`} strokeOpacity=".5" />))}
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={1.5 + p[2] * 3.5} fill={`url(#${gid})`} />)}
      <text x="20" y="232" fill="#fff" fillOpacity=".12" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="46">{title.split(' ')[0]}</text>
    </svg>
  )
}

function Card({ p, onOpen, t }) {
  const ref = useRef()
  const tilt = (e) => {
    glowMove(e)
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    ref.current.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`
  }
  const d = p[t.lang]
  return (
    <button ref={ref} className="card proj" onPointerMove={tilt} onPointerLeave={() => (ref.current.style.transform = '')} onClick={() => onOpen(p)} aria-haspopup="dialog">
      <div className="cover">
        {p.image ? <img src={p.image} alt={p.imageAlt?.[t.lang] || ''} loading="lazy" decoding="async" width="800" height="500" /> : <Cover id={p.id} title={d.title} />}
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
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; prev?.focus?.() }
  }, [onClose])
  const rows = [['problem', d.problem], ['solution', d.solution], ['result', d.result]]
  return (
    <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="modal card" role="dialog" aria-modal="true" aria-label={d.title} tabIndex={-1} ref={ref}
        initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }} onClick={(e) => e.stopPropagation()}>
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
  const tt = { ...t, lang }
  return (
    <section id="projects" className="sec">
      <div className="wrap">
        <SectionHead num="04" label={t.projects.label} title={t.projects.title} />
        <Reveal><p className="mono hint-line">{t.projects.hint}</p></Reveal>
        <div className="grid-2 proj-grid">
          {projects.map((p, i) => <Reveal key={p.id} delay={(i % 2) * 0.1}><Card p={p} t={tt} onOpen={setOpen} /></Reveal>)}
        </div>
      </div>
      <AnimatePresence>{open && <Modal p={open} t={tt} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
