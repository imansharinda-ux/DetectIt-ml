export function LogoMark({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M22.9 6.2A12 12 0 1 0 22.9 25.8" stroke="#fff" strokeWidth="2.6" />
      <path d="M19.6 11.1A6 6 0 1 0 19.6 20.9" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="2.6" fill="#0085F9" />
      <path d="M16 16H31" stroke="#0085F9" strokeWidth="2.6" />
      <path d="M29.7 12.5v7" stroke="#0085F9" strokeWidth="2.6" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span>
      Detect<span className="accent">It</span>
    </span>
  )
}
