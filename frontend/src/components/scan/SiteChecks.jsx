function formatAge(days) {
  if (days >= 730) return `${Math.floor(days / 365)} years`
  if (days >= 60) return `${Math.floor(days / 30)} months`
  return `${days} days`
}

function rows(checks) {
  const age = checks.domain_age
  const cert = checks.certificate
  return [
    {
      name: 'Phishing blocklist',
      value: checks.in_blocklist === null ? 'Could not check' : checks.in_blocklist ? 'Reported as phishing' : 'Not reported',
      state: checks.in_blocklist === null ? 'unknown' : checks.in_blocklist ? 'bad' : 'good',
      help: 'OpenPhish list of phishing pages found in the last hours',
    },
    {
      name: 'Website age',
      value: checks.on_hosting_service
        ? 'Page on a free hosting service'
        : age
          ? `${formatAge(age.days)} (since ${age.registered})`
          : 'Could not check',
      state: checks.on_hosting_service ? 'warn' : !age ? 'unknown' : age.days < 30 ? 'bad' : age.days < 180 ? 'warn' : 'good',
      help: checks.on_hosting_service
        ? 'Anyone can make a page here, so the age of the main website does not help'
        : `When ${checks.domain ?? 'the website'} was first registered`,
    },
    {
      name: 'HTTPS certificate',
      value: !cert ? 'No secure connection' : cert.valid ? `Valid${cert.issuer ? `, from ${cert.issuer}` : ''}` : `Not valid (${cert.reason})`,
      state: !cert ? 'warn' : cert.valid ? 'good' : 'bad',
      help: 'A valid certificate only means the connection is private, not that the site is honest',
    },
    {
      name: 'Website online',
      value: checks.resolves ? 'Yes' : 'No, the address does not exist now',
      state: checks.resolves ? 'good' : 'warn',
      help: 'Phishing sites are often taken down after a few days',
    },
  ]
}

const REASONS = {
  blocklist: 'The score was set to 99 because this link is on the phishing blocklist.',
  old_domain_with_valid_certificate: 'The score was lowered because the website is more than 3 years old and has a valid certificate.',
  very_new_domain: 'The score was raised because the website is less than a month old. Most phishing websites are new.',
}

export default function SiteChecks({ report }) {
  if (!report.checks || report.checks.resolves === null) return null
  const model = Number.isFinite(report.modelProbability) ? Math.round(report.modelProbability * 100) : null
  return (
    <div className="card site-checks">
      <div className="site-checks__head">
        <span className="site-checks__title">Live website checks</span>
        {model !== null && model !== report.score && (
          <span className="site-checks__change">Model score {model} → final score {report.score}</span>
        )}
      </div>
      <div className="site-checks__grid">
        {rows(report.checks).map((row) => (
          <div key={row.name} className={`site-check site-check--${row.state}`}>
            <span className="site-check__name">{row.name}</span>
            <span className="site-check__value">{row.value}</span>
            <small>{row.help}</small>
          </div>
        ))}
      </div>
      {report.checkReasons.map((reason) => (
        <p key={reason} className="site-checks__reason">{REASONS[reason]}</p>
      ))}
    </div>
  )
}
