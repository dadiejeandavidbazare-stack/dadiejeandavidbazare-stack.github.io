import { lazy, Suspense, useRef, useState, useEffect } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { useInView } from '../hooks/useInView.js'
import { env } from '../hooks/env.js'
import { rings } from '../data/stack.js'
import { Reveal, SectionHead, glowMove } from './Reveal.jsx'

const StackScene = lazy(() => import('../three/StackScene.jsx'))

export function About() {
  const { t } = useLang()
  return (
    <section id="about" className="sec">
      <div className="wrap grid-2">
        <div>
          <SectionHead num="01" label={t.about.label} title={t.about.title} />
          <Reveal delay={0.1}><p className="lead">{t.about.p1}</p></Reveal>
          <Reveal delay={0.18}><p className="lead dim">{t.about.p2}</p></Reveal>
        </div>
        <Reveal className="facts" delay={0.15}>
          {t.about.facts.map(([k, v]) => (
            <div className="fact card" key={k} onPointerMove={glowMove}><span className="mono label">{k}</span><p>{v}</p></div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

export function What() {
  const { t } = useLang()
  return (
    <section id="what" className="sec">
      <div className="wrap">
        <SectionHead num="02" label={t.what.label} title={t.what.title} />
        <div className="grid-3">
          {t.what.items.map((it, i) => (
            <Reveal key={it.t} delay={i * 0.1}>
              <article className="card pillar" onPointerMove={glowMove}>
                <span className="mono idx">0{i + 1}</span>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
                <i className="bar" />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Stack() {
  const { t } = useLang()
  const box = useRef()
  const inView = useInView(box, '200px')
  const [mount, setMount] = useState(false)
  useEffect(() => { if (inView && env.tier !== 'off') setMount(true) }, [inView])
  const all = rings.flatMap((r) => r.items)
  return (
    <section className="sec stack-sec" aria-label={t.stack.label}>
      <div className="wrap">
        <SectionHead num="" label={t.stack.label} title={t.stack.title} />
      </div>
      <div className={'stack-stage' + (env.tier === 'off' ? ' flat' : '')} ref={box}>
        {env.tier === 'off' ? (
          <div className="wrap chips-fallback">{rings.map((r) => r.items.map((s) => <span key={s} className="chip" style={{ '--c': r.color }}>{s}</span>))}</div>
        ) : (
          mount && <Suspense fallback={null}><StackScene active={inView} /></Suspense>
        )}
        <ul className="sr-only">{all.map((s) => <li key={s}>{s}</li>)}</ul>
      </div>
      <div className="wrap legend">
        {rings.map((r) => <span key={r.id} className="mono" style={{ '--c': r.color }}><i />{t.stack.rings[r.id]}</span>)}
        {env.tier !== 'off' && <span className="mono hint">{t.stack.hint}</span>}
      </div>
    </section>
  )
}

export function Experience() {
  const { t } = useLang()
  const ref = useRef()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const h = useSpring(scrollYProgress, { stiffness: 90, damping: 24 })
  return (
    <section id="exp" className="sec">
      <div className="wrap">
        <SectionHead num="03" label={t.exp.label} title={t.exp.title} />
        <div className="timeline" ref={ref}>
          <div className="tl-line"><motion.i style={{ scaleY: h }} /></div>
          {t.exp.items.map((it, i) => (
            <Reveal key={it.title} className={'tl-item ' + it.kind} delay={0.05}>
              <span className="tl-dot" aria-hidden="true" />
              <div className="tl-date mono">{it.date}<em>{it.kind === 'work' ? t.exp.work : t.exp.edu}</em></div>
              <div className="card tl-card" onPointerMove={glowMove}>
                <h3>{it.title}</h3>
                <p className="org">{it.org}</p>
                {it.lines && <ul>{it.lines.map((l) => <li key={l}>{l}</li>)}</ul>}
                {it.note && <p className="note mono">{it.note}</p>}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Freelance() {
  const { t } = useLang()
  return (
    <section id="freelance" className="sec">
      <div className="wrap">
        <SectionHead num="05" label={t.freelance.label} title={t.freelance.title} />
        <Reveal><p className="lead narrow">{t.freelance.lead}</p></Reveal>
        <div className="grid-4">
          {t.freelance.items.map((it, i) => (
            <Reveal key={it.t} delay={i * 0.08}>
              <article className="card svc" onPointerMove={glowMove}>
                <span className="svc-ico mono" aria-hidden="true">{['{ }', '▦', '</>', '↻'][i]}</span>
                <h3>{it.t}</h3><p>{it.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="center" delay={0.2}><a className="btn primary big" href="#contact">{t.freelance.cta}<span aria-hidden>→</span></a></Reveal>
      </div>
    </section>
  )
}
