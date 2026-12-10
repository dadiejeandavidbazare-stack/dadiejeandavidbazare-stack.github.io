import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { content } from '../data/content.js'

const Ctx = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { const s = localStorage.getItem('lang'); if (s === 'fr' || s === 'en') return s } catch {}
    return 'fr' // français par défaut
  })
  useEffect(() => {
    const t = content[lang]
    document.documentElement.lang = lang
    document.title = t.meta.title
    const set = (sel, v) => document.querySelector(sel)?.setAttribute('content', v)
    set('meta[name="description"]', t.meta.description)
    set('meta[property="og:title"]', t.meta.title)
    set('meta[property="og:description"]', t.meta.description)
    set('meta[name="twitter:title"]', t.meta.title)
    set('meta[name="twitter:description"]', t.meta.description)
    try { localStorage.setItem('lang', lang) } catch {}
  }, [lang])
  const value = useMemo(() => ({ lang, t: content[lang], toggle: () => setLang((l) => (l === 'fr' ? 'en' : 'fr')) }), [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
