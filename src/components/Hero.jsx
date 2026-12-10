import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { cvHref } from './Contact.jsx'

export default function Hero({ ready }) {
  const { t, lang } = useLang()
  const [i, setI] = useState(0)
  useEffect(() => { const id = setInterval(() => setI((n) => n + 1), 2600); return () => clearInterval(id) }, [])
  const role = t.hero.roles[i % t.hero.roles.length]
  const intro = (delay, y = 18) => ({ initial: { opacity: 0, y }, animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y }, transition: { delay, duration: 0.8, ease: [0.2, 0.7, 0.2, 1] } })

  return (
    <section id="top" data-zone="top" className="zone hero">
      <div className="pin">
        <div className="wrap hero-inner">
          <motion.p className="mono kicker" {...intro(0.05, 10)}>{t.hero.kicker}</motion.p>
          <h1>
            <motion.span className="hello" {...intro(0.15)}>{t.hero.hello}</motion.span>
            <span className="sr-only">{t.hero.name}</span>
            <span className="name" aria-hidden="true">
              {[...t.hero.name].map((c, k) => (
                <motion.span key={k} className="letter" style={{ '--k': k / t.hero.name.length }} {...intro(0.25 + k * 0.04, 46)}>{c === ' ' ? ' ' : c}</motion.span>
              ))}
            </span>
          </h1>
          <div className="role" aria-live="polite">
            <span className="mono prompt">&gt;</span>
            <AnimatePresence mode="wait">
              <motion.span key={lang + role} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.3 }}>
                {role}
              </motion.span>
            </AnimatePresence>
            <i className="caret" />
          </div>
          <motion.p className="sub" {...intro(0.7)}>{t.hero.sub}</motion.p>
          <motion.div className="cta-row" {...intro(0.85)}>
            <a className="btn primary" href="#projects">{t.hero.cta1}<span aria-hidden>→</span></a>
            <a className="btn ghost" href="#contact">{t.hero.cta2}</a>
            <a className="btn ghost dl" href={cvHref(lang)} download>{t.hero.cv}<span aria-hidden>↓</span></a>
          </motion.div>
        </div>
        <a href="#about" className="scroll-hint mono" aria-label={t.hero.scroll}><span>{t.hero.scroll}</span><i /></a>
      </div>
    </section>
  )
}
