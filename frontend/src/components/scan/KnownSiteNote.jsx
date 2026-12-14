export default function KnownSiteNote({ site }) {
  const shared = site.shared_content
  const popular = !shared && site.rank
  const title = shared
    ? `Real ${site.name} link, but check what it opens`
    : popular
      ? `Popular website: ${site.domain}`
      : `Known website: ${site.name}`
  const text = shared
    ? `${site.domain} is a well-known website, so the link itself is not a fake site. But on ${site.name}, anyone can share their own documents, forms, pages or posts. A shared page can still ask for your password, card details or a payment. DetectIt only checks the link, not what is inside the page.`
    : popular
      ? `${site.domain} is one of the most visited websites in the world (number ${site.rank.toLocaleString()} in the Tranco list), and no phishing was found on it in our training data. Still make sure the address in your browser is exactly ${site.domain}.`
      : `${site.domain} is on our list of well-known websites, so this is the real ${site.name}. Still make sure the address in your browser is exactly ${site.domain}.`
  return (
    <div className={`card known-note ${shared ? 'known-note--shared' : ''}`}>
      <span className="known-note__icon">{shared ? '!' : '✓'}</span>
      <div className="known-note__body">
        <span className="known-note__title">{title}</span>
        <p>{text}</p>
      </div>
    </div>
  )
}
