import { useEffect, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLang } from '../hooks/lang.jsx'
import { setSound } from '../fx/sound.js'
import { useTheme, toggleTheme } from '../hooks/theme.js'
import { pauseScroll, resumeScroll } from '../fx/smooth.js'

const ids = ['about', 'what', 'exp', 'projects', 'freelance', 'contact']

export default function Nav() {
  const { t, lang, toggle } = useLang()
  const [open, setOpen] = useState(false)
  const theme = useTheme()
  const themeLabel = theme === 'dark' ? t.nav.toLight : t.nav.toDark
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
        <button type="button" className="theme" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {theme === 'dark'
              ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
              : <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z" />}
          </svg>
        </button>
        <button type="button" className={'sound' + (sound ? ' on' : '')} onClick={toggleSound} aria-pressed={sound} aria-label={t.contact.soundOn} title={t.contact.soundOn}><i /><i /><i /><i /></button>
        <button className="lang" onClick={toggle} aria-label={t.nav.lang} title={t.nav.lang}>
          <span className={lang === 'fr' ? 'on' : ''}>FR</span><i /><span className={lang === 'en' ? 'on' : ''}>EN</span>
        </button>
        <button className={'burger' + (open ? ' open' : '')} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={t.nav.menu}><span /><span /></button>
      </div>
    </header>
  )
}
