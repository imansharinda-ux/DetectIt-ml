import { COLORS } from '../../lib/analyzeUrl'

export default function UrlAnatomy({ report }) {
  return (
    <div className="card anatomy-card">
      <span className="card__title">Look at the address</span>
      <div className="anatomy">
        {report.parts.map((part, i) => (
          <span key={i} style={{ color: part.risky ? COLORS.danger : '#e2e2e2', borderBottomColor: part.risky ? COLORS.danger : '#3a3a3a' }}>
            {part.text}
          </span>
        ))}
      </div>
      <div className="legend legend--wide">
        <span><i className="legend__line" style={{ background: COLORS.danger }} />Part with a warning sign</span>
        <span><i className="legend__line" style={{ background: '#3a3a3a' }} />Looks normal</span>
      </div>
    </div>
  )
}
