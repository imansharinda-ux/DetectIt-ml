import { useEffect, useState } from 'react'

export function useRevealed(delay = 80) {
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), delay)
    return () => clearTimeout(t)
  }, [delay])
  return revealed
}

export function useCountUp(target, start, frames = 40, interval = 30) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (!start) return undefined
    let k = 0
    const id = setInterval(() => {
      k += 1
      setValue(Math.round(target * (1 - Math.pow(1 - k / frames, 3))))
      if (k >= frames) clearInterval(id)
    }, interval)
    return () => clearInterval(id)
  }, [target, start, frames, interval])
  return value
}
