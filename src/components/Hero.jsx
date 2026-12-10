import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { useInView } from '../hooks/useInView.js'
import { env } from '../hooks/env.js'
import { links } from '../data/content.js'
import { cvHref } from './Contact.jsx'

const HeroScene = lazy(() => import('../three/HeroScene.jsx'))

export default function Hero() {
  const { t, lang } = useLang()
  const box = useRef()
  const inView = useInView(box, '0px')
  const [mount, setMount] = useState(false)
  const [i, setI] = useState(0)

  // la 3D ne se charge qu'après le premier rendu (texte visible immédiatement)
  useEffect(() => {
    if (env.tier === 'off') return
    const go = () => setMount(true)
    const id = 'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 300)
    return () => ('cancelIdleCallback' in window ? cancelIdleCallback(id) : clearTimeout(id))
  }, [])
  useEffect(() => { const id = setInterval(() => setI((n) => n + 1), 2600); return () => clearInterval(id) }, [])
  const role = t.hero.roles[i % t.hero.roles.length]

  return (
    <section id="top" className="hero" ref={box}>
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-fallback" />
        {mount && <Suspense fallback={null}><HeroScene active={inView} /></Suspense>}
        <div className="hero-vignette" />
      </div>
      <div className="wrap hero-inner">
        <motion.p className="mono kicker" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>{t.hero.kicker}</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}>
          <span className="hello">{t.hero.hello}</span>
          <span className="name grad-text">{t.hero.name}</span>
        </motion.h1>
        <div className="role" aria-live="polite">
          <span className="mono prompt">&gt;</span>
          <AnimatePresence mode="wait">
            <motion.span key={lang + role} initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }} transition={{ duration: 0.35 }}>
              {role}
            </motion.span>
          </AnimatePresence>
          <i className="caret" />
        </div>
        <motion.p className="sub" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{t.hero.sub}</motion.p>
        <motion.div className="cta-row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}>
          <a className="btn primary" href="#projects">{t.hero.cta1}<span aria-hidden>→</span></a>
          <a className="btn ghost" href="#contact">{t.hero.cta2}</a>
          <a className="btn ghost dl" href={cvHref(lang)} download>{t.hero.cv}<span aria-hidden>↓</span></a>
        </motion.div>
      </div>
      <a href="#about" className="scroll-hint mono" aria-label={t.hero.scroll}><span>{t.hero.scroll}</span><i /></a>
    </section>
  )
}
