import { useEffect, useRef, useState } from 'react'

export default function LinkInput({ id, value, onChange, onSubmit, size = 'large', placeholder, autoFocus = false }) {
  const [pasted, setPasted] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const handlePaste = (event) => {
    const text = event.clipboardData?.getData('text')?.trim()
    if (!text) return
    event.preventDefault()
    onChange(text)
    setPasted(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setPasted(false)
      onSubmit(text)
    }, 750)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') onSubmit(value)
  }

  const ready = value.trim().length > 0

  return (
    <div className={`link-input link-input--${size}${pasted ? ' is-pasted' : ''}`}>
      <div className="link-input__inner">
        <span className="link-input__sheen" aria-hidden="true" />
        <span className="link-input__icon">
          {pasted ? (
            <svg className="pop" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7cc4ff" strokeWidth="1.8" aria-hidden="true">
              <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
              <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
            </svg>
          )}
        </span>
        <label htmlFor={id} className="sr-only">
          Link to check
        </label>
        <input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck="false"
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          onPaste={handlePaste}
          onKeyDown={handleKeyDown}
        />
        <button type="button" className={`link-input__go${ready ? ' is-ready' : ''}`} onClick={() => onSubmit(value)} aria-label="Check this link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  )
}
