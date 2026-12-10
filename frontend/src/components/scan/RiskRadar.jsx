import { COLORS } from '../../lib/analyzeUrl'

const CX = 160
const CY = 150
const R = 100

function point(i, k) {
  const angle = ((-90 + i * 72) * Math.PI) / 180
  return [CX + R * k * Math.cos(angle), CY + R * k * Math.sin(angle)]
}

const ring = (k) => [0, 1, 2, 3, 4].map((i) => point(i, k).map((v) => v.toFixed(1)).join(',')).join(' ')

function valueColor(v) {
  return v >= 60 ? COLORS.danger : v >= 30 ? COLORS.warn : COLORS.safe
}

export default function RiskRadar({ report, revealed }) {
  const pts = report.categories.map((c, i) => point(i, revealed ? Math.max(c.value, 4) / 100 : 0.04))
  return (
    <div className="card radar-card">
      <div className="card__head">
        <span className="card__title">Risk profile</span>
        <span className="card__hint">0 = safe · 100 = risky</span>
      </div>
      <svg viewBox="-50 0 420 290" className="radar" role="img" aria-label="Risk profile radar chart">
        <g fill="none" stroke="#262626">
          {[0.25, 0.5, 0.75, 1].map((k) => (
            <polygon key={k} points={ring(k)} />
          ))}
        </g>
        <g stroke="#1f1f1f">
          {[0, 1, 2, 3, 4].map((i) => {
            const [x, y] = point(i, 1)
            return <line key={i} x1={CX} y1={CY} x2={x} y2={y} />
          })}
        </g>
        <polygon
          points={pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}
          fill={report.color}
          fillOpacity="0.22"
          stroke={report.color}
          strokeWidth="2"
          style={{ transition: 'all 1.2s ease' }}
        />
        {pts.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4" fill={report.color} style={{ transition: 'all 1.2s ease' }} />
        ))}
        {report.categories.map((c, i) => {
          const angle = ((-90 + i * 72) * Math.PI) / 180
          const x = CX + 124 * Math.cos(angle)
          const y = CY + 124 * Math.sin(angle) + 4 - (i === 0 ? 6 : 0)
          const anchor = Math.abs(x - CX) < 5 ? 'middle' : x > CX ? 'start' : 'end'
          return (
            <text key={c.name} x={x} y={y} fill="#bdbdbd" fontSize="12" textAnchor={anchor} fontFamily="Geologica, Arial, sans-serif">
              {c.name}
            </text>
          )
        })}
      </svg>
      <div className="radar__values">
        {report.categories.map((c) => (
          <div key={c.name}>
            <span style={{ color: valueColor(c.value) }}>{c.value}</span>
            <small>{c.name}</small>
          </div>
        ))}
      </div>
    </div>
  )
}
