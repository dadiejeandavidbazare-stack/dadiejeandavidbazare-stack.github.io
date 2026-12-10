import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { setSound } from '../fx/sound.js'
import { pauseScroll, resumeScroll } from '../fx/smooth.js'

const ids = ['about', 'what', 'exp', 'projects', 'freelance', 'contact']

export default function Nav() {
  const { t, lang, toggle } = useLang()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [sound, setOn] = useState(false) // désactivé par défaut
  const toggleSound = () => { setSound(!sound); setOn(!sound) }
  const { scrollYProgress } = useScroll()
  const sx = useSpring(scrollYProgress, { stiffness: 120, damping: 28 })

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: '-45% 0px -50% 0px' })
    // « top » (accueil) est observé aussi, pour ne rien surligner une fois remonté
    ;['top', ...ids].forEach((id) => { const el = document.getElementById(id); el && io.observe(el) })
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (open) pauseScroll(); else resumeScroll() }, [open])

  return (
    <header className="nav">
      <motion.div className="progress" style={{ scaleX: sx }} />
      <a href="#top" className="logo" aria-label="David BAZARE — accueil"><b>DB</b><span className="mono">/data</span></a>
      <nav className={open ? 'open' : ''} aria-label="Navigation principale">
        {ids.map((id, i) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : ''} onClick={() => setOpen(false)}>
            <span className="mono">0{i + 1}</span>{t.nav[id]}
          </a>
        ))}
      </nav>
      <div className="nav-right">
        <button type="button" className={'sound' + (sound ? ' on' : '')} onClick={toggleSound} aria-pressed={sound} aria-label={t.contact.soundOn} title={t.contact.soundOn}><i /><i /><i /><i /></button>
        <button className="lang" onClick={toggle} aria-label={t.nav.lang} title={t.nav.lang}>
          <span className={lang === 'fr' ? 'on' : ''}>FR</span><i /><span className={lang === 'en' ? 'on' : ''}>EN</span>
        </button>
        <button className={'burger' + (open ? ' open' : '')} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t.nav.menu}><span /><span /></button>
      </div>
    </header>
  )
}
