// Détection de capacités : décide du niveau de la scène 3D.
//  tier: 'high' | 'low' | 'off'      (off = pas de WebGL ou ?q=off)
//  reduce: prefers-reduced-motion
const mq = (q) => typeof matchMedia !== 'undefined' && matchMedia(q).matches

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch { return false }
}

export function detectEnv() {
  const q = new URLSearchParams(location.search).get('q') // ?q=high|low|off pour tester
  const reduce = mq('(prefers-reduced-motion: reduce)')
  const small = mq('(max-width: 820px)') || mq('(pointer: coarse)')
  const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4
  let tier = !hasWebGL() ? 'off' : small || weak ? 'low' : 'high'
  if (q === 'high' || q === 'low' || q === 'off') tier = q
  return { tier, reduce, small }
}

export const env = typeof window !== 'undefined' ? detectEnv() : { tier: 'off', reduce: false, small: false }

// Progression de défilement partagée (lue par les scènes 3D sans re-render React)
export const scrollState = { hero: 0 }
if (typeof window !== 'undefined') {
  const upd = () => { scrollState.hero = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.95))) }
  window.addEventListener('scroll', upd, { passive: true })
  upd()
}
