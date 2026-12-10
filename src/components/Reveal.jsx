import Split from './Split.jsx'

// En-tête de section : le titre se révèle lettre par lettre au rythme du défilement (voir useScrubText)
export function SectionHead({ num, label, title }) {
  return (
    <div className="sec-head" data-reveal>
      {num && <div className="sec-num"><span className="mono">{num}</span><i /></div>}
      <p className="mono label">{label}</p>
      <h2><Split text={title} /></h2>
    </div>
  )
}

// Carte avec halo qui suit la souris
export function glowMove(e) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
