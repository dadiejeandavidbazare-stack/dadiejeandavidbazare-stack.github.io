// Indicateur de section 01 → 06 sur le bord droit.
import { useEffect, useState } from 'react'
import { useLang } from '../hooks/lang.jsx'

const SECTIONS = [['about', '01'], ['what', '02'], ['exp', '03'], ['projects', '04'], ['freelance', '05'], ['contact', '06']]

export default function Hud() {
  const { t } = useLang()
  const [i, setI] = useState(-1)
  useEffect(() => {
    const upd = () => {
      let cur = -1
      SECTIONS.forEach(([id], k) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top < innerHeight * 0.5) cur = k })
      setI(cur)
    }
    window.addEventListener('scroll', upd, { passive: true }); upd()
    return () => window.removeEventListener('scroll', upd)
  }, [])
  return (
    <aside className={'hud mono' + (i < 0 ? ' idle' : '')} aria-label="Sections">
      <span className="hud-now" aria-hidden="true">{i < 0 ? '00' : SECTIONS[i][1]}</span>
      <ol>
        {SECTIONS.map(([id, n], k) => (
          <li key={id}><a href={'#' + id} className={k === i ? 'on' : ''} aria-current={k === i ? 'true' : undefined}><span className="sr-only">{n} {t.nav[id]}</span><i /></a></li>
        ))}
      </ol>
      <span aria-hidden="true">06</span>
    </aside>
  )
}
