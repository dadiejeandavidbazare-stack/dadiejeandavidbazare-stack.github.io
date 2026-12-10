// Écran d'entrée : pourcentage réel (polices, scène 3D, première image) et petite animation de données.
import { useEffect, useState } from 'react'
import { store } from '../fx/journey.js'
import { env } from '../hooks/env.js'
import { pauseScroll, resumeScroll } from '../fx/smooth.js'

export default function Loader({ onDone }) {
  const [pct, setPct] = useState(0)
  const [gone, setGone] = useState(false)
  useEffect(() => {
    let fonts = false, finished = false, shown = 0
    const start = performance.now()
    document.fonts.ready.then(() => { fonts = true })
    pauseScroll()
    const finish = () => {
      if (finished) return
      finished = true; clearInterval(timer); clearTimeout(safety)
      setPct(100); resumeScroll(); onDone()
      setTimeout(() => setGone(true), 650)
    }
    const timer = setInterval(() => {
      const time = Math.min(1, (performance.now() - start) / 1300)
      const target = Math.min(time * 100, 15 + (fonts ? 25 : 0) + (store.ready || env.tier === 'off' ? 60 : time * 35))
      shown = Math.min(target, shown + Math.max(1, (target - shown) * 0.2))
      setPct(Math.round(shown))
      if (shown >= 99.5) finish()
    }, 40)
    const safety = setTimeout(finish, 5000) // ne jamais bloquer le contenu
    return () => { clearInterval(timer); clearTimeout(safety); resumeScroll() }
  }, [onDone])
  if (gone) return null
  return (
    <div className={'loader' + (pct >= 100 ? ' out' : '')} role="status" aria-label={`Chargement ${pct} %`}>
      <div className="loader-bars" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
      <div className="loader-pct mono" aria-hidden="true">{String(pct).padStart(3, '0')}<small>%</small></div>
      <div className="loader-line" aria-hidden="true"><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
      <p className="mono loader-txt" aria-hidden="true">{'ingest → transform → render'}</p>
    </div>
  )
}
