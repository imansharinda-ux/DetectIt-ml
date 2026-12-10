import { COLORS } from '../../lib/analyzeUrl'

export default function WhyCard({ report }) {
  const badColor = report.score >= 70 ? COLORS.danger : COLORS.warn
  return (
    <div className="card why-card">
      <span className="why-card__title">{report.whyTitle}</span>
      <div className="why-card__grid">
        {report.why.map((item) => (
          <div key={item.text} className={`why-item ${item.good ? 'why-item--good' : 'why-item--bad'}`}>
            <span className="why-item__mark" style={{ background: item.good ? COLORS.safe : badColor }}>
              {item.good ? '✓' : '✕'}
            </span>
            <span>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
