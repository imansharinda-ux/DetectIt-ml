import { Link } from 'react-router-dom'
import { LogoMark, Wordmark } from './Logo'

export default function Footer() {
  return (
    <footer className="footer">
      <span className="footer__brand">
        <LogoMark size={40} />
        <Wordmark />
      </span>
      <nav className="footer__links" aria-label="Footer">
        <Link to="/">Check a link</Link>
        <Link to="/guide">How to spot phishing</Link>
      </nav>
    </footer>
  )
}
