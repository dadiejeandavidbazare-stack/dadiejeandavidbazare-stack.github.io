import { useEffect, useRef } from 'react'

// Curseur discret : point + anneau qui suit avec inertie. Désactivé sur tactile.
export default function Cursor() {
  const dot = useRef(), ring = useRef()
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = -100, y = -100, rx = -100, ry = -100, raf, shown = false
    const move = (e) => {
      x = e.clientX; y = e.clientY
      if (!shown) { shown = true; rx = x; ry = y; document.documentElement.classList.add('has-cursor') }
    }
    const over = (e) => {
      const hot = e.target.closest?.('a,button,[data-hover],input,textarea,label,summary')
      ring.current?.classList.toggle('hot', !!hot)
      const labelled = e.target.closest?.('[data-cursor]')
      ring.current?.classList.toggle('labelled', !!labelled)
      if (ring.current) ring.current.dataset.label = labelled?.dataset.cursor || ''
      ring.current?.classList.toggle('text', !!e.target.closest?.('input,textarea'))
    }
    const loop = () => {
      rx += (x - rx) * (reduce ? 1 : 0.18); ry += (y - ry) * (reduce ? 1 : 0.18)
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
      raf = requestAnimationFrame(loop)
    }
    const leave = () => document.documentElement.classList.remove('has-cursor')
    const enter = () => shown && document.documentElement.classList.add('has-cursor')
    const down = () => ring.current?.classList.add('down'), up = () => ring.current?.classList.remove('down')
    addEventListener('pointerdown', down); addEventListener('pointerup', up)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerover', over, { passive: true })
    document.addEventListener('mouseleave', leave); document.addEventListener('mouseenter', enter)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf); removeEventListener('pointerdown', down); removeEventListener('pointerup', up); removeEventListener('pointermove', move); removeEventListener('pointerover', over)
      document.removeEventListener('mouseleave', leave); document.removeEventListener('mouseenter', enter)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [])
  return (<><div ref={ring} className="cursor-ring" aria-hidden="true" /><div ref={dot} className="cursor-dot" aria-hidden="true" /></>)
}
