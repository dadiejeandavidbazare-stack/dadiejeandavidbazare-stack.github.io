import { useLang } from '../hooks/lang.jsx'
import { rings } from '../data/stack.js'
import { store } from '../fx/journey.js'
import { env } from '../hooks/env.js'
import { Reveal, SectionHead, glowMove } from './Reveal.jsx'

// À propos : les particules forment « DB » à côté du texte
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

export function What() {
  const { t } = useLang()
  return (
    <section id="what" data-zone="what" className="sec">
      <div className="wrap">
        <SectionHead num="02" label={t.what.label} title={t.what.title} />
        <div className="grid-3">
          {t.what.items.map((it, i) => (
            <Reveal key={it.t} delay={i * 0.1}>
              <article className="card pillar" onPointerMove={glowMove}>
                <span className="mono idx">0{i + 1}</span>
                <h3>{it.t}</h3>
                <p>{it.d}</p>
                <i className="bar" />
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

// Stack : les blocs (scène 3D) s'assemblent puis orbitent ; la liste reste accessible au clavier
export function Stack() {
  const { t } = useLang()
  const hot = (v) => () => { store.stackHot = v }
  return (
    <section id="stack" data-zone="stack" className="zone stack" aria-label={t.stack.label}>
      <div className="pin">
        <div className="wrap stack-wrap">
          <SectionHead label={t.stack.label} title={t.stack.title} />
          <div className="stack-lists">
            {rings.map((r) => (
              <div key={r.id} className="stack-group" style={{ '--cd': r.color, '--cl': r.light }} data-step>
                <p className="mono"><i />{t.stack.rings[r.id]}</p>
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

// Expérience : la caméra traverse un tunnel, les points clés arrivent un par un
export function Experience() {
  const { t } = useLang()
  const work = t.exp.items.filter((i) => i.kind === 'work'), edu = t.exp.items.filter((i) => i.kind === 'edu')
  return (
    <section id="exp" data-zone="exp" className="zone exp">
      <div className="pin">
        <div className="wrap exp-wrap">
          <SectionHead num="03" label={t.exp.label} title={t.exp.title} />
          {work.map((it) => (
            <article key={it.title} className="card exp-card">
              <header data-step>
                <p className="mono exp-date">{it.date} · {t.exp.work}</p>
                <h3>{it.title}</h3>
                <p className="org">{it.org}</p>
              </header>
              <ul>{it.lines.map((l) => <li key={l} data-step>{l}</li>)}</ul>
              {it.note && <p className="note mono" data-step>{it.note}</p>}
            </article>
          ))}
          {edu.map((it) => (
            <article key={it.title} className="card edu-card" data-step>
              <p className="mono exp-date">{t.exp.edu} · {it.date}</p>
              <h3>{it.title}</h3>
              <p className="org">{it.org}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Freelance() {
  const { t } = useLang()
  return (
    <section id="freelance" data-zone="freelance" className="sec">
      <div className="wrap">
        <SectionHead num="05" label={t.freelance.label} title={t.freelance.title} />
        <Reveal><p className="lead narrow">{t.freelance.lead}</p></Reveal>
        <div className="grid-4">
          {t.freelance.items.map((it, i) => (
            <Reveal key={it.t} delay={env.mode === 'flat' ? 0 : i * 0.08}>
              <article className="card svc" onPointerMove={glowMove}>
                <span className="svc-ico mono" aria-hidden="true">{['{ }', '▦', '</>', '↻'][i]}</span>
                <h3>{it.t}</h3><p>{it.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <Reveal className="center" delay={0.2}><a className="btn primary big" href="#contact">{t.freelance.cta}<span aria-hidden>→</span></a></Reveal>
      </div>
    </section>
  )
}
