import { buildReport, localProbability, parseUrl } from './analyzeUrl'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')
const TIMEOUT_MS = 15000

async function fetchProbability(url) {
  const response = await fetch(`${API_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) throw new Error(`API returned ${response.status}`)
  const data = await response.json()
  const probability = Number(data.phishing_probability)
  if (!Number.isFinite(probability)) throw new Error('API response has no phishing_probability')
  return {
    probability,
    knownSite: data.known_site ?? null,
    checks: data.checks ?? null,
    lookalike: data.lookalike ?? null,
    sharedHosting: data.shared_hosting ?? null,
    checkReasons: data.check_reasons ?? [],
    modelProbability: Number(data.model_probability),
  }
}

export function isValidUrl(url) {
  return parseUrl(url) !== null
}

export async function checkUrl(url) {
  const parsed = parseUrl(url)
  if (!parsed) throw new Error('Not a valid link')
  let probability = localProbability(parsed)
  let knownSite = null
  let extra = { checks: null, lookalike: null, sharedHosting: null, checkReasons: [], modelProbability: null }
  let source = 'demo'
  if (API_URL) {
    try {
      const result = await fetchProbability(url)
      ;({ probability, knownSite } = result)
      extra = { checks: result.checks, lookalike: result.lookalike, sharedHosting: result.sharedHosting, checkReasons: result.checkReasons, modelProbability: result.modelProbability }
      source = 'api'
    } catch (error) {
      console.warn('DetectIt API not reachable, using demo scoring instead.', error)
    }
  }
  return { ...buildReport(url, probability, knownSite, extra.checkReasons, extra.lookalike, extra.sharedHosting), ...extra, source }
}
