// Thème clair (défaut) ou sombre. Première visite : réglage du système ; ensuite : choix mémorisé.
// L'attribut data-theme est posé avant l'affichage par le petit script de index.html.
import { useSyncExternalStore } from 'react'

const KEY = 'theme'
const subs = new Set()
const stored = () => { try { return localStorage.getItem(KEY) } catch { return null } }

export const getTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')

function apply(theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#02030a' : '#f5f7fb')
  subs.forEach((f) => f())
}

export function toggleTheme() {
  const next = getTheme() === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem(KEY, next) } catch { /* navigation privée */ }
  apply(next)
}

// tant que le visiteur n'a rien choisi, on suit le système
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light') })
apply(getTheme())

const subscribe = (f) => { subs.add(f); return () => subs.delete(f) }
export const useTheme = () => useSyncExternalStore(subscribe, getTheme)
