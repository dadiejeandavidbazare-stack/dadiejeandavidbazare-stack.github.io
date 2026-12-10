import { motion } from 'framer-motion'
import Split from './Split.jsx'
import { env } from '../hooks/env.js'

export const Reveal = ({ children, delay = 0, y = 28, className, as = 'div', ...rest }) => {
  if (env.reduce) { const Tag = as; return <Tag className={className} {...rest}>{children}</Tag> }
  const M = motion[as]
  return (
    <M className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
       viewport={{ once: true, margin: '-12% 0px' }} transition={{ duration: 0.8, delay, ease: [0.2, 0.7, 0.2, 1] }} {...rest}>
      {children}
    </M>
  )
}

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
