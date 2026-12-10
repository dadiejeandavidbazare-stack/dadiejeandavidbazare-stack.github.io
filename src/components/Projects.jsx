import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { projects } from '../data/projects.js'
import { env } from '../hooks/env.js'
import { useTheme } from '../hooks/theme.js'
import { store } from '../fx/journey.js'
import { pauseScroll, resumeScroll } from '../fx/smooth.js'
import { SectionHead, glowMove } from './Reveal.jsx'
import AccessDiagram from './AccessDiagram.jsx'
import { Stats } from './Count.jsx'

const srcOf = (v, theme) => (typeof v.src === 'string' ? v.src : v.src[theme])

function Visual({ v, theme, lang, ...rest }) {
  return <img src={srcOf(v, theme)} alt={v.alt[lang]} decoding="async" {...rest} />
}

function Card({ p, onOpen, onFocus, t, theme }) {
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
    <button className="card proj" data-cursor={t.projects.cursor} onPointerMove={tilt} onPointerLeave={reset} onClick={() => onOpen(p)} onFocus={onFocus} aria-haspopup="dialog">
      <div className="cover">
        <div className="cover-in">{p.diagram ? <AccessDiagram lang={t.lang} /> : <Visual v={p.visuals[0]} theme={theme} lang={t.lang} width="800" height="500" loading="lazy" />}</div>
        {p.confidential && <span className="lock mono">internal</span>}
      </div>
      <div className="proj-body">
        <span className="mono label">{d.tag}</span>
        <h3>{d.title}</h3>
        <p>{d.summary}</p>
        {p.figures && <Stats items={p.figures.map((f) => ({ ...f, label: f[t.lang] }))} />}
        {d.notes && <p className="proj-notes mono">{d.notes.map((n) => <span key={n}>{n}</span>)}</p>}
        <div className="chips">{p.stack.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}</div>
        <span className="more mono">{t.projects.open} <b aria-hidden>→</b></span>
      </div>
    </button>
  )
}

function Modal({ p, onClose, t, theme }) {
  const ref = useRef()
  const [shot, setShot] = useState(0)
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
  const rows = [['role', d.role], ['problem', d.problem], ['solution', d.solution]]
  const v = p.visuals?.[shot]
  return (
    <motion.div className="modal-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="modal card" data-lenis-prevent role="dialog" aria-modal="true" aria-label={d.title} tabIndex={-1} ref={ref}
        initial={{ opacity: 0, scale: 0.72, rotateX: 14, y: 60, transformPerspective: 1200 }} animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0, transformPerspective: 1200 }} exit={{ opacity: 0, scale: 0.88, y: 30 }}
        transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-x" onClick={onClose} aria-label={t.projects.close}>×</button>
        <div className="modal-body">
          <span className="mono label">{d.tag}</span>
          <h3>{d.title}</h3>
          {d.notes && <ul className="modal-notes mono">{d.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
          <figure className="gallery">
            <div className="shot">{p.diagram ? <AccessDiagram lang={t.lang} /> : <Visual v={v} theme={theme} lang={t.lang} />}</div>
            {v && (
              <figcaption>
                <span>{v.caption[t.lang]}</span>
                <a className="mono" href={srcOf(v, theme)} target="_blank" rel="noopener noreferrer">{t.projects.full} ↗</a>
              </figcaption>
            )}
            {p.visuals?.length > 1 && (
              <div className="thumbs">
                {p.visuals.map((x, i) => (
                  <button type="button" key={i} className={i === shot ? 'on' : ''} aria-pressed={i === shot} aria-label={x.alt[t.lang]} onClick={() => setShot(i)}>
                    <img src={srcOf(x, theme)} alt="" decoding="async" />
                  </button>
                ))}
              </div>
            )}
          </figure>
          {rows.map(([k, val], i) => <div className="case-row" key={k}><span className="mono"><em>0{i + 1}</em> {t.projects[k]}</span><p>{val}</p></div>)}
          <div className="case-row"><span className="mono"><em>04</em> {t.projects.stack}</span><div className="chips">{p.stack.map((s) => <span key={s} className="chip">{s}</span>)}</div></div>
          <div className="case-row"><span className="mono"><em>05</em> {t.projects.result}</span><p>{d.result}</p></div>
          {p.link && <a className="btn ghost" href={p.link} target="_blank" rel="noopener noreferrer">{t.projects.code} ↗</a>}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Projects({ deck }) {
  const { t, lang } = useLang()
  const theme = useTheme()
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  const section = useRef()
  const tt = { ...t, lang }

  // clavier : la fiche qui reçoit le focus est amenée au-dessus de la pile
  const focusCard = (e, i) => {
    if (!deck || !e.currentTarget.matches(':focus-visible')) return
    const el = section.current, total = (projects.length - 2) * 1.2 + 1.4
    const p = i === 0 ? 0 : ((i - 1) * 1.2 + 1) / total
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * (el.offsetHeight - innerHeight), behavior: 'instant' })
  }
  const cards = projects.map((p, i) => (
    <div className="slot" key={p.id} {...(deck ? {} : { 'data-slide': i % 2 ? 'right' : 'left' })}>
      <Card p={p} t={tt} theme={theme} onOpen={setOpen} onFocus={(e) => focusCard(e, i)} />
    </div>
  ))
  const head = (
    <>
      <SectionHead num="03" label={t.projects.label} title={t.projects.title} />
      {!deck && <p className="mono hint-line">{t.projects.hint}</p>}
    </>
  )

  return (
    <section id="projects" data-zone="projects" ref={section} key={deck ? 'deck' : 'grid'} className={'projects ' + (deck ? 'zone deck' : 'sec')}>
      {deck ? (
        <div className="pin">
          <div className="wrap">{head}<div className="deck-stage">{cards}</div></div>
        </div>
      ) : (
        <div className="wrap">{head}<div className="proj-grid">{cards}</div></div>
      )}
      {createPortal(<AnimatePresence>{open && <Modal p={open} t={tt} theme={theme} onClose={close} />}</AnimatePresence>, document.body)}
    </section>
  )
}
