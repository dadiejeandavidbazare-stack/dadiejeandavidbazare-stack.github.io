import { useEffect, useState } from 'react'
// true tant que l'élément est (presque) visible ; sert à suspendre le rendu 3D hors écran.
export function useInView(ref, margin = '100px') {
  const [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) { setV(true); return }
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return v
}
