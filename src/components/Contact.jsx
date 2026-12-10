import { useState } from 'react'
import { useLang } from '../hooks/lang.jsx'
import { links } from '../data/content.js'
import { Reveal, SectionHead, glowMove } from './Reveal.jsx'

export const cvHref = (lang) => `${import.meta.env.BASE_URL}cv/CV_David_Bazare_${lang === 'fr' ? 'FR' : 'EN'}.pdf`
// Formulaire Formspree « Portfolio » (identifiant public, visible dans le site) ; VITE_FORMSPREE_ID le remplace
const FORM_ID = import.meta.env.VITE_FORMSPREE_ID || 'meakedyz'

export default function Contact() {
  const { t, lang } = useLang()
  const [state, setState] = useState('idle')

  const submit = async (e) => {
    e.preventDefault()
    const f = e.currentTarget, data = new FormData(f)
    if (!FORM_ID) { // repli mailto tant que l'identifiant Formspree n'est pas fourni
      const body = `${data.get('message')}\n\n— ${data.get('name')} (${data.get('email')})`
      location.href = `mailto:${links.email}?subject=${encodeURIComponent(t.contact.subject)}&body=${encodeURIComponent(body)}`
      return
    }
    setState('sending')
    try {
      const r = await fetch(`https://formspree.io/f/${FORM_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      if (!r.ok) throw new Error()
      setState('ok'); f.reset()
    } catch { setState('err') }
  }

  return (
    <section id="contact" className="sec contact-sec">
      <div className="wrap">
        <SectionHead num="06" label={t.contact.label} title={t.contact.title} />
        <div className="grid-2 contact-grid">
          <Reveal>
            <p className="lead">{t.contact.lead}</p>
            <ul className="links">
              <li><a href={`mailto:${links.email}`} data-hover><span className="mono">@</span>{links.email}</a></li>
              <li><a href={`tel:${links.phoneHref}`} data-hover><span className="mono">☎</span>{links.phone}</a></li>
              <li><a href={links.linkedin} target="_blank" rel="noopener noreferrer"><span className="mono">in</span>{links.linkedinLabel}</a></li>
              <li><a href={links.github} target="_blank" rel="noopener noreferrer"><span className="mono">gh</span>{links.githubLabel}</a></li>
            </ul>
            <div className="cta-row">
              <a className="btn ghost dl" href={cvHref('fr')} download>{t.contact.cvFr}<span aria-hidden>↓</span></a>
              <a className="btn ghost dl" href={cvHref('en')} download>{t.contact.cvEn}<span aria-hidden>↓</span></a>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <form className="card form" onSubmit={submit} onPointerMove={glowMove}>
              <label><span className="mono">{t.contact.name}</span><input name="name" required autoComplete="name" /></label>
              <label><span className="mono">{t.contact.email}</span><input name="email" type="email" required autoComplete="email" /></label>
              <label><span className="mono">{t.contact.message}</span><textarea name="message" rows="5" required /></label>
              <button className="btn primary" type="submit" disabled={state === 'sending'}>{state === 'sending' ? t.contact.sending : t.contact.send}<span aria-hidden>→</span></button>
              {!FORM_ID && <p className="mono tiny">{t.contact.mailtoNote}</p>}
              {state === 'ok' && <p className="status ok" role="status">{t.contact.ok}</p>}
              {state === 'err' && <p className="status err" role="alert">{t.contact.err} <a href={`mailto:${links.email}`}>{links.email}</a></p>}
            </form>
          </Reveal>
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
