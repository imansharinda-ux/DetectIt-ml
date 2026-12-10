const STEPS = ['Reading the address', 'Looking for warning signs', 'Measuring the risk', 'Building your report']

export default function ScanProgress({ url, step }) {
  const progress = Math.min(step + 1, 4) / 4
  return (
    <div className="card scan-progress rise">
      <div className="scan-progress__ring">
        <svg viewBox="0 0 200 200" width="200" height="200" aria-hidden="true">
          <circle cx="100" cy="100" r="80" fill="none" stroke="#151515" strokeWidth="10" />
          <circle
            cx="100"
            cy="100"
            r="80"
            fill="none"
            stroke="#0085F9"
            strokeWidth="10"
            strokeDasharray={`${(502.7 * progress).toFixed(1)} 502.7`}
            transform="rotate(-90 100 100)"
            style={{ transition: 'stroke-dasharray .5s ease' }}
          />
          <circle cx="100" cy="100" r="62" fill="none" stroke="#5cc2ff" strokeOpacity="0.6" strokeDasharray="40 10 4 10">
            <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="3s" repeatCount="indefinite" />
          </circle>
        </svg>
        <div className="scan-progress__pct">
          <span>{Math.round(progress * 100)}%</span>
          <small>checking</small>
        </div>
      </div>
      <div className="scan-progress__body">
        <div className="scan-progress__url">
          {url}
          <span className="sweep" />
        </div>
        <ul className="scan-progress__steps">
          {STEPS.map((label, i) => {
            const state = i < step ? 'done' : i === step ? 'active' : 'pending'
            return (
              <li key={label} className={`step step--${state}`}>
                <span className="step__dot" />
                {state === 'done' ? `${label} — done` : label}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
