import { useCountUp } from '../../lib/hooks'

const GLOWS = {
  Dangerous: 'rgba(255,122,26,0.18)',
  Suspicious: 'rgba(232,197,71,0.14)',
  Safe: 'rgba(0,133,249,0.2)',
}

export default function ScoreCard({ report, revealed, onReset }) {
  const shown = useCountUp(report.score, revealed)
  const arc = revealed ? (452.4 * report.score) / 100 : 0
  return (
    <div className="card score-card">
      <div className="score-card__glow" style={{ background: `radial-gradient(ellipse 60% 70% at 0% 0%, ${GLOWS[report.level]}, transparent 70%)` }} />
      <div className="score-card__grid">
        <div className="gauge">
          <svg viewBox="0 0 240 240" width="240" height="240" role="img" aria-label={`Phishing score ${report.score} out of 100`}>
            <circle cx="120" cy="120" r="96" fill="none" stroke="#1a1a1a" strokeWidth="14" strokeDasharray="452.4 603.2" transform="rotate(135 120 120)" />
            <circle
              cx="120"
              cy="120"
              r="96"
              fill="none"
              stroke={report.color}
              strokeWidth="14"
              strokeDasharray={`${arc.toFixed(1)} 603.2`}
              transform="rotate(135 120 120)"
              style={{ transition: 'stroke-dasharray 1.4s cubic-bezier(.2,.8,.2,1)' }}
            />
            <circle cx="120" cy="120" r="78" fill="none" stroke="#222" strokeWidth="1" strokeDasharray="2 6" />
            <text x="34" y="214" fill="#6f6f6f" fontSize="11" fontFamily="IBM Plex Mono">0</text>
            <text x="190" y="214" fill="#6f6f6f" fontSize="11" fontFamily="IBM Plex Mono">100</text>
          </svg>
          <div className="gauge__value">
            <span style={{ color: report.color }}>{shown}</span>
            <small>phishing score</small>
          </div>
        </div>
        <div className="score-card__body">
          <span className="level-pill" style={{ borderColor: report.color, color: report.color }}>
            {report.level} · {report.score}/100
          </span>
          <div className="verdict" style={{ color: report.color }}>{report.verdict}</div>
          <p className="score-card__summary">{report.summary}</p>
          <div className="scale">
            <div className="scale__bar">
              <span className="scale__marker" style={{ left: revealed ? `calc(${report.score}% - 1px)` : '0%' }} />
            </div>
            <div className="scale__labels">
              <span>Safe 0–30</span>
              <span>Suspicious 30–70</span>
              <span>Dangerous 70–100</span>
            </div>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onReset}>
            Scan another link
          </button>
        </div>
      </div>
    </div>
  )
}
