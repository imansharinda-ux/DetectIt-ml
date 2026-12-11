export default function KnownSiteNote({ site }) {
  const shared = site.shared_content
  return (
    <div className={`card known-note ${shared ? 'known-note--shared' : ''}`}>
      <span className="known-note__icon">{shared ? '!' : '✓'}</span>
      <div className="known-note__body">
        <span className="known-note__title">
          {shared ? `Real ${site.name} link, but check what it opens` : `Known website: ${site.name}`}
        </span>
        <p>
          {shared
            ? `${site.domain} is a well-known website, so the link itself is not a fake site. But on ${site.name}, anyone can share their own documents, forms, pages or posts. A shared page can still ask for your password, card details or a payment. DetectIt only checks the link, not what is inside the page.`
            : `${site.domain} is on our list of well-known websites, so this is the real ${site.name}. Still make sure the address in your browser is exactly ${site.domain}.`}
        </p>
      </div>
    </div>
  )
}
