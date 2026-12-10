import { useRef, useState } from 'react'
import { useLang } from '../hooks/lang.jsx'
import { links, fallbackMail } from '../data/content.js'
import { SectionHead, glowMove } from './Reveal.jsx'

export const cvHref = (lang) => `${import.meta.env.BASE_URL}cv/CV_David_Bazare_${lang === 'fr' ? 'FR' : 'EN'}.pdf`
// Formulaire Formspree « Portfolio » (identifiant public, visible dans le site) ; VITE_FORMSPREE_ID le remplace
const FORM_ID = import.meta.env.VITE_FORMSPREE_ID || 'meakedyz'

export default function Contact() {
  const { t, lang } = useLang()
  const [state, setState] = useState('idle')

  const draft = useRef({})
  // secours : ouvre la messagerie du visiteur ; l'adresse n'apparaît jamais dans la page
  const openMail = () => {
    const d = draft.current
    const body = `${d.message || ''}\n\n— ${d.name || ''} (${d.email || ''})`
    location.href = `mailto:${fallbackMail()}?subject=${encodeURIComponent(t.contact.subject)}&body=${encodeURIComponent(body)}`
  }
  const submit = async (e) => {
    e.preventDefault()
    const f = e.currentTarget, data = new FormData(f)
    draft.current = Object.fromEntries(data)
    setState('sending')
    try {
      const r = await fetch(`https://formspree.io/f/${FORM_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      if (!r.ok) throw new Error()
      setState('ok'); f.reset()
    } catch { setState('err') }
  }

  return (
    <section id="contact" data-zone="contact" className="sec contact-sec">
      <div className="wrap">
        <SectionHead num="05" label={t.contact.label} title={t.contact.title} />
        <div className="grid-2 contact-grid">
          <div>
            <p className="lead" data-wipe>{t.contact.lead}</p>
            <ul className="links" data-slide="left">
              <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer"><span className="mono">in</span>{links.linkedinLabel}</a></li>
              <li><a href={links.github} target="_blank" rel="noopener noreferrer"><span className="mono">gh</span>{links.githubLabel}</a></li>
            </ul>
            <div className="cta-row" data-slide="up">
              <a className="btn ghost dl" href={cvHref('fr')} download>{t.contact.cvFr}<span aria-hidden>↓</span></a>
              <a className="btn ghost dl" href={cvHref('en')} download>{t.contact.cvEn}<span aria-hidden>↓</span></a>
            </div>
          </div>
          <div data-slide="right">
            <form className="card form" onSubmit={submit} onPointerMove={glowMove}>
              <label><span className="mono">{t.contact.name}</span><input name="name" required autoComplete="name" /></label>
              <label><span className="mono">{t.contact.email}</span><input name="email" type="email" required autoComplete="email" /></label>
              <label><span className="mono">{t.contact.message}</span><textarea name="message" rows="5" required /></label>
              <button className="btn primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? t.contact.sending : t.contact.send}<span aria-hidden>→</span></button>
              {state === 'ok' && <p className="status ok" role="status">{t.contact.ok}</p>}
              {state === 'err' && (
                <div className="status err" role="alert">
                  <p>{t.contact.err}</p>
                  <button type="button" className="btn ghost" onClick={openMail}>{t.contact.errMail}</button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const { t } = useLang()
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <span>{t.footer}</span>
        <a href="#top" className="mono">{t.top} ↑</a>
      </div>
    </footer>
  )
}
