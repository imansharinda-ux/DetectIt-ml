import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHECKS, DOMAIN_EXAMPLES } from '../data/guide'

export default function GuidePage() {
  const [active, setActive] = useState(0)
  const example = DOMAIN_EXAMPLES[active]
  const color = example.fake ? '#FF7A1A' : '#4DB2FF'

  return (
    <>
      <section className="section page-hero page-hero--blue rise">
        <div className="container stack-lg">
          <div className="eyebrow">Guide</div>
          <h1 className="display display--xl">How to spot a phishing website.</h1>
          <p className="lead lead--wide">
            A phishing site copies a real one, like your bank or a delivery company, to steal your password, OTP or card number. These checks help,
            but a fake site can still look real. If you are not sure, paste the link into DetectIt.
          </p>
        </div>
      </section>

      <section className="section section--tight-top">
        <div className="container stack-xl">
          <div className="card card--solid domain-card">
            <div className="card__head">
              <span className="card__title card__title--lg">First, find the real domain</span>
              <span className="card__hint">Tap an example to see where it really goes</span>
            </div>
            <div className="pills">
              {DOMAIN_EXAMPLES.map((ex, i) => (
                <button key={ex.label} type="button" className={`pill${i === active ? ' is-active' : ''}`} onClick={() => setActive(i)}>
                  {ex.label}
                </button>
              ))}
            </div>
            <div className="domain-card__url">
              <span className="dim">{example.pre}</span>
              <span style={{ color, borderBottomColor: color }} className="domain-card__domain">
                {example.domain}
              </span>
              <span className="dim">{example.post}</span>
            </div>
            <p className="domain-card__note">{example.note}</p>
            <div className="domain-card__rule">
              Rule: find the first single <code>/</code> after the <code>://</code>. The two words just before it are the real site. Everything to the
              left of them can be made up by anyone.
            </div>
          </div>

          <div className="grid-2">
            {CHECKS.map((check, i) => (
              <div key={check.title} className="card card--solid card--hover check-card">
                <div className="check-card__head">
                  <span className="check-card__n">0{i + 1}</span>
                  <span className="check-card__title">{check.title}</span>
                </div>
                <p>{check.text}</p>
                <div className="check-card__examples">
                  <span className="bad">✕ {check.bad}</span>
                  <span className="good">✓ {check.good}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight-top">
        <Link to="/clicked" className="container softcard">
          <div className="stack-sm">
            <span className="eyebrow eyebrow--orange">Already clicked?</span>
            <span className="softcard__title">See what to do right now</span>
          </div>
          <span className="softcard__link">
            Open the step-by-step help
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </Link>
      </section>

      <section className="section cta-band">
        <div className="container grid-cta">
          <h2 className="display display--md">Not sure about a link? Let us check it.</h2>
          <div>
            <Link to="/" className="btn btn--primary">
              Check a link
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
