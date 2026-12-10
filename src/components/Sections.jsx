import { useLang } from '../hooks/lang.jsx'
import { rings } from '../data/stack.js'
import { store } from '../fx/journey.js'
import { SectionHead, glowMove } from './Reveal.jsx'

// Chapitre 1 : les particules forment « DB » à côté du texte
export function About() {
  const { t } = useLang()
  return (
    <section id="about" data-zone="about" className="zone about">
      <div className="pin">
        <div className="wrap">
          <div className="about-col">
            <SectionHead num="01" label={t.about.label} title={t.about.title} />
            <p className="lead" data-step>{t.about.p1}</p>
            <p className="lead dim" data-step>{t.about.p2}</p>
            <div className="facts" data-step>
              {t.about.facts.map(([k, v]) => (
                <div className="fact card" key={k} onPointerMove={glowMove}><span className="mono label">{k}</span><p>{v}</p></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Chapitre 2 : les blocs (scène 3D) s'assemblent puis orbitent ; les trois domaines restent accessibles au clavier
export function Skills() {
  const { t } = useLang()
  const hot = (v) => () => { store.stackHot = v }
  return (
    <section id="stack" data-zone="stack" className="zone stack">
      <div className="pin">
        <div className="wrap stack-wrap">
          <SectionHead num="02" label={t.stack.label} title={t.stack.title} />
          <div className="stack-lists">
            {rings.map((r) => (
              <div key={r.id} className="stack-group" style={{ '--cd': r.color, '--cl': r.light }} data-step>
                <h3><i />{t.stack.pillars[r.id].t}</h3>
                <p>{t.stack.pillars[r.id].d}</p>
                <ul>
                  {r.items.map((s) => (
                    <li key={s}><button type="button" className="chip" onPointerEnter={hot(s)} onPointerLeave={hot(null)} onFocus={hot(s)} onBlur={hot(null)}>{s}</button></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// Chapitre 4 : l'expérience et les principes de travail
export function Method() {
  const { t } = useLang()
  const m = t.method
  return (
    <section id="method" data-zone="method" className="sec method">
      <div className="wrap">
        <SectionHead num="04" label={m.label} title={m.title} />
        <div className="method-grid">
          <article className="card exp-card" data-step onPointerMove={glowMove}>
            <p className="mono exp-date">{m.job.date} · {m.work}</p>
            <h3>{m.job.title}</h3>
            <p className="org">{m.job.org}</p>
            <ul>{m.job.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          </article>
          <div className="principles">
            {m.principles.map((p) => (
              <article className="card principle" key={p.t} data-step onPointerMove={glowMove}>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
