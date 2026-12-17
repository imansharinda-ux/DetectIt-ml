export default function SharedHostingNote({ hosting }) {
  return (
    <div className="card known-note known-note--shared">
      <span className="known-note__icon">?</span>
      <div className="known-note__body">
        <span className="known-note__title">Free page on {hosting.service}: check it yourself</span>
        <p>
          On {hosting.service}, anyone can make a free page, so honest people and scammers both use it. The model
          cannot tell them apart from the link alone, so DetectIt does not call this page phishing or safe. Look at who
          made the page before you trust it.
        </p>
      </div>
    </div>
  )
}
