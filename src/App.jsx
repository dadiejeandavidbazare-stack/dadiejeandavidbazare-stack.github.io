import { MotionConfig } from 'framer-motion'
import { LangProvider } from './hooks/lang.jsx'
import Cursor from './components/Cursor.jsx'
import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import { About, What, Stack, Experience, Freelance } from './components/Sections.jsx'
import Projects from './components/Projects.jsx'
import Contact, { Footer } from './components/Contact.jsx'

export default function App() {
  return (
    <LangProvider>
      <MotionConfig reducedMotion="user">
        <Cursor />
        <div className="bg-grid" aria-hidden="true" />
        <Nav />
        <main>
          <Hero />
          <About />
          <What />
          <Stack />
          <Experience />
          <Projects />
          <Freelance />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </LangProvider>
  )
}
