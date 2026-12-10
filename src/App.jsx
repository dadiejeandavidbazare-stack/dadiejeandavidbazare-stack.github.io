import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { LangProvider, useLang } from './hooks/lang.jsx'
import { env } from './hooks/env.js'
import { startSmooth } from './fx/smooth.js'
import { useScrubText } from './fx/useScrubText.js'
import { useDeck } from './hooks/useDeck.js'
import Loader from './components/Loader.jsx'
import Cursor from './components/Cursor.jsx'
import Nav from './components/Nav.jsx'
import Hud from './components/Hud.jsx'
import Hero from './components/Hero.jsx'
import { About, Skills, Method } from './components/Sections.jsx'
import Projects from './components/Projects.jsx'
import Contact, { Footer } from './components/Contact.jsx'

const Universe = env.mode === 'flat' || env.tier === 'off' ? null : lazy(() => import('./three/Universe.jsx'))

function Site() {
  const { lang } = useLang()
  const [ready, setReady] = useState(env.mode === 'flat')
  const done = useCallback(() => setReady(true), [])
  useEffect(() => startSmooth(), [])
  const deck = useDeck()
  useScrubText(lang, deck)
  return (
    <>
      {env.mode !== 'flat' && <Loader onDone={done} />}
      <Cursor />
      {Universe ? <Suspense fallback={null}><Universe /></Suspense> : <div className="flat-bg" aria-hidden="true" />}
      <div className="bg-grid" aria-hidden="true" />
      <Nav />
      <Hud />
      <main>
        <Hero ready={ready} />
        <About />
        <Skills />
        <Projects deck={deck} />
        <Method />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <LangProvider>
      <MotionConfig reducedMotion={env.reduce ? 'always' : 'user'}>
        <Site />
      </MotionConfig>
    </LangProvider>
  )
}
