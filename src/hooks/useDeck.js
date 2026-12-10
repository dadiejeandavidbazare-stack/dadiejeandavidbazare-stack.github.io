// La pile de projets demande un écran large et assez haut ; sinon, simple grille.
import { useEffect, useState } from 'react'
import { env } from './env.js'

const fits = () => env.mode === 'full' && innerWidth >= 900 && innerHeight >= 520

export function useDeck() {
  const [deck, setDeck] = useState(fits)
  useEffect(() => {
    const upd = () => setDeck(fits())
    window.addEventListener('resize', upd)
    return () => window.removeEventListener('resize', upd)
  }, [])
  return deck
}
