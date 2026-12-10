import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CASES, REPORT_TO, TAKEOVER_SIGNS } from '../data/clicked'

export default function ClickedPage() {
  const [active, setActive] = useState(0)
  const [done, setDone] = useState({})
  const current = CASES[active]
  const finished = done[active] || {}
  const count = current.steps.filter((_, i) => finished[i]).length

  const toggle = (i) => setDone({ ...done, [active]: { ...finished, [i]: !finished[i] } })

  return (
    <>
      <section className="section page-hero page-hero--orange rise">
        <div className="container stack-lg">
          <div className="eyebrow eyebrow--orange">Emergency help</div>
          <h1 className="display display--xl">Clicked a scam link? Don't panic.</h1>
          <p className="lead lead--wide">Most damage can be stopped if you act quickly. Tell us what happened and we'll show you exactly what to do.</p>
        </div>
      </section>

      <section className="section section--tight-top">
        <div className="container stack-lg">
          <span className="subhead">What happened after you clicked?</span>
          <div className="grid-4">
            {CASES.map((c, i) => (
              <button
                key={c.title}
                type="button"
                className={`case-btn case-btn--${c.tone}${i === active ? ' is-active' : ''}`}
                onClick={() => setActive(i)}
                aria-pressed={i === active}
              >
                <span className="case-btn__n">0{i + 1}</span>
                <span className="case-btn__title">{c.title}</span>
                <span className="case-btn__risk">{c.risk}</span>
              </button>
            ))}
          </div>

          <div className="grid-2 grid-2--steps">
            <div className="card card--solid card--lg steps-card">
              <div className="card__head">
                <span className="steps-card__title">Do this now</span>
                <span className="card__hint">
                  {count} of {current.steps.length} done · tap a step when you finish it
                </span>
              </div>
              {current.steps.map(([title, text], i) => (
                <button key={title} type="button" className={`step-row${finished[i] ? ' is-done' : ''}`} onClick={() => toggle(i)} aria-pressed={!!finished[i]}>
                  <span className="step-row__check">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth="3" aria-hidden="true">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  </span>
                  <span className="step-row__text">
                    <span className="step-row__title">{title}</span>
                    <span className="step-row__desc">{text}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="stack-lg">
              <div className="card card--solid card--lg side-card">
                <span className="card__title">Report it</span>
                {REPORT_TO.map(([who, how]) => (
                  <div key={who} className="side-card__item">
                    <span>{who}</span>
                    {how}
                  </div>
                ))}
              </div>
              <div className="card card--solid card--lg side-card">
                <span className="card__title">Signs your account was taken</span>
                {TAKEOVER_SIGNS.map((sign) => (
                  <span key={sign} className="bullet">
                    <i />
                    {sign}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section cta-band">
        <div className="container grid-cta">
          <h2 className="display display--md">Check the next link before you click.</h2>
          <div className="row-md">
            <Link to="/" className="btn btn--primary">
              Check a link
            </Link>
            <Link to="/guide" className="btn btn--ghost">
              How to spot phishing
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
