import { Link, NavLink } from 'react-router-dom'
import { LogoMark, Wordmark } from './Logo'

const LINKS = [
  {
    to: '/',
    label: 'Scan link',
    tone: 'blue',
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-4-4" />
      </>
    ),
  },
  {
    to: '/guide',
    label: 'Learn to spot scams',
    tone: 'blue',
    icon: (
      <>
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
  },
  {
    to: '/clicked',
    label: 'Clicked a scam?',
    tone: 'orange',
    icon: (
      <>
        <path d="M12 3l9 16H3z" />
        <path d="M12 10v4M12 17h.01" />
      </>
    ),
  },
]

export default function Header() {
  return (
    <header className="topbar">
      <div className="navpill">
        <Link to="/" className="brand">
          <LogoMark />
          <Wordmark />
        </Link>
        <nav className="nav-links" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end className={({ isActive }) => `navlink navlink--${link.tone}${isActive ? ' is-active' : ''}`}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                {link.icon}
              </svg>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div aria-hidden="true" />
      </div>
    </header>
  )
}
