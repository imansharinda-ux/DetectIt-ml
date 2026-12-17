import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import LinkInput from '../components/LinkInput'
import ImpactChart from '../components/scan/ImpactChart'
import RiskRadar from '../components/scan/RiskRadar'
import ScanProgress from '../components/scan/ScanProgress'
import ScoreCard from '../components/scan/ScoreCard'
import TodoCard from '../components/scan/TodoCard'
import UrlAnatomy from '../components/scan/UrlAnatomy'
import WhyCard from '../components/scan/WhyCard'
import KnownSiteNote from '../components/scan/KnownSiteNote'
import SiteChecks from '../components/scan/SiteChecks'
import LookalikeNote from '../components/scan/LookalikeNote'
import SharedHostingNote from '../components/scan/SharedHostingNote'
import { checkUrl, isValidUrl } from '../lib/api'
import { useRevealed } from '../lib/hooks'

const SAMPLES = [
  'https://www.google.com',
  'http://paypal-login-verify.xyz/account/update',
  'https://secure-apple.id-verify.top/signin?session=8842',
  'https://github.com/imansharinda-ux/DetectIt-ml',
]

const STEP_MS = 300

function shortUrl(url) {
  const bare = url.replace(/^https?:\/\//, '')
  return bare.length > 34 ? `${bare.slice(0, 34)}…` : bare
}

const FEATURES = [
  {
    title: 'We never open the link',
    text: 'Only the web address is checked, so nothing can run on your device.',
    icon: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  },
  {
    title: 'Answer in seconds',
    text: 'A clear Phishing or Legitimate result, with the reasons behind it.',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
  },
  {
    title: 'Free, no sign-up',
    text: 'No account and no personal details needed to check a link.',
    icon: (
      <>
        <rect x="4" y="10" width="16" height="11" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
]

function Result({ report, onReset }) {
  const revealed = useRevealed()
  return (
    <div className="result rise">
      <div className="result__head">
        <span>Result</span>
        <span className="result__url">{report.url}</span>
        <span className={`result__source result__source--${report.source}`}>
          {report.source === 'api' ? 'Score from the DetectIt model' : 'Demo score (model API not running)'}
        </span>
      </div>
      <div className="grid-2 grid-2--wide">
        <ScoreCard report={report} revealed={revealed} onReset={onReset} />
        <RiskRadar report={report} revealed={revealed} />
      </div>
      {report.knownSite && <KnownSiteNote site={report.knownSite} />}
      {report.lookalike && <LookalikeNote lookalike={report.lookalike} />}
      {report.sharedHosting && !report.lookalike && !report.checkReasons?.includes('blocklist') && <SharedHostingNote hosting={report.sharedHosting} />}
      <SiteChecks report={report} />
      <WhyCard report={report} />
      <div className="grid-2 grid-2--wide">
        <ImpactChart report={report} revealed={revealed} />
        <TodoCard report={report} />
      </div>
      <UrlAnatomy report={report} />
    </div>
  )
}

export default function ScanPage() {
  const [url, setUrl] = useState('')
  const [phase, setPhase] = useState('idle')
  const [step, setStep] = useState(0)
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')
  const timer = useRef(null)
  const run = useRef(0)

  useEffect(() => () => clearInterval(timer.current), [])

  const startScan = async (value = url) => {
    const target = String(value).trim()
    if (!target) return
    if (!isValidUrl(target)) {
      setError("That doesn't look like a link. Try something like example.com/login")
      return
    }
    setError('')
    const id = ++run.current
    clearInterval(timer.current)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setUrl(target)
    setReport(null)
    setStep(0)
    setPhase('scanning')

    const steps = new Promise((resolve) => {
      let current = 0
      timer.current = setInterval(() => {
        current += 1
        if (current >= 4) {
          clearInterval(timer.current)
          resolve()
        } else {
          setStep(current)
        }
      }, STEP_MS)
    })

    const [result] = await Promise.all([checkUrl(target), steps])
    if (id !== run.current) return
    setStep(4)
    setReport(result)
    setPhase('done')
  }

  const reset = () => {
    run.current += 1
    clearInterval(timer.current)
    setUrl('')
    setReport(null)
    setPhase('idle')
    setStep(0)
    setError('')
  }

  const handleChange = (value) => {
    setUrl(value)
    if (error) setError('')
  }

  return (
    <>
      {phase === 'idle' ? (
        <section className="hero">
          <div className="hero__content rise">
            <div className="eyebrow">Free phishing link checker</div>
            <h1 className="display hero__title">
              Know if a link is <span className="gradient-text">safe</span> before you click it.
            </h1>
            <p className="lead">
              Got a link in a text, email or WhatsApp message? Paste it here. DetectIt tells you in seconds if it is a phishing site or a real one,
              without opening it.
            </p>
            <div className="hero__input">
              <LinkInput id="url-in" value={url} onChange={handleChange} onSubmit={startScan} placeholder="Paste any link here…" />
              {error && <p className="input-error">{error}</p>}
            </div>
            <div className="samples">
              <span>Try:</span>
              {SAMPLES.map((sample) => (
                <button key={sample} type="button" className="chip" onClick={() => startScan(sample)}>
                  {shortUrl(sample)}
                </button>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="section compact-bar">
          <div className="container rise">
            <div className="compact-bar__head">
              <button type="button" className="back-btn" onClick={reset}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M19 12H5M11 6l-6 6 6 6" />
                </svg>
                New check
              </button>
              <span className="mono-label">PASTE ANOTHER LINK AND PRESS ENTER</span>
            </div>
            <LinkInput id="url-in2" size="small" value={url} onChange={handleChange} onSubmit={startScan} placeholder="Paste another link…" />
            {error && <p className="input-error">{error}</p>}
          </div>
        </section>
      )}

      <section className="section section--results">
        <div className="container">
          {phase === 'idle' && (
            <div className="features grid-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="feature">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0085F9" strokeWidth="1.6" aria-hidden="true">
                    {f.icon}
                  </svg>
                  <div>
                    <div className="feature__title">{f.title}</div>
                    <div className="feature__text">{f.text}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {phase === 'scanning' && <ScanProgress url={url} step={step} />}
          {phase === 'done' && report && <Result report={report} onReset={reset} />}
        </div>
      </section>

      <section className="section cta-band cta-band--blue">
        <div className="container grid-cta">
          <h2 className="display display--md">Free guide: learn to spot scam links.</h2>
          <div className="stack-md">
            <p className="muted">A 2-minute read with real examples of fake links.</p>
            <Link to="/guide" className="btn btn--ghost">
              Open the guide
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
