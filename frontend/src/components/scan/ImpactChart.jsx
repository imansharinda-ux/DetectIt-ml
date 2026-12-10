import { COLORS } from '../../lib/analyzeUrl'

export default function ImpactChart({ report, revealed }) {
  return (
    <div className="card impact-card">
      <div className="card__head">
        <span className="card__title">What moved the score</span>
        <span className="legend">
          <span><i style={{ background: COLORS.danger }} />raises risk</span>
          <span><i style={{ background: COLORS.safe }} />lowers risk</span>
        </span>
      </div>
      {report.impact.map((row) => {
        const color = row.raises ? COLORS.danger : COLORS.safe
        return (
          <div key={row.label} className="impact-row">
            <span className="impact-row__label">{row.label}</span>
            <div className="impact-row__track">
              <div className="bar" style={{ width: revealed ? `${row.width.toFixed(0)}%` : '0%', background: color }} />
            </div>
            <span className="impact-row__pts" style={{ color }}>{row.points}</span>
          </div>
        )
      })}
    </div>
  )
}
