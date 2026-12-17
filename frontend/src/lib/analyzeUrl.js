const SUSPICIOUS_WORDS = ['login', 'signin', 'verify', 'account', 'update', 'secure', 'bank', 'confirm', 'password', 'wallet', 'free', 'bonus']
const SUSPICIOUS_TLDS = ['top', 'xyz', 'tk', 'ml', 'ga', 'cf', 'gq', 'ru', 'cn', 'info', 'biz', 'club', 'online', 'site', 'live', 'app', 'dev', 'io', 'co']
const SHORTENERS = ['bit.ly', 'goo.gl', 'tinyurl.com', 't.co', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly']
const BRANDS = ['paypal', 'apple', 'google', 'microsoft', 'amazon', 'facebook', 'netflix', 'bank', 'ebay', 'outlook', 'office', 'instagram', 'whatsapp', 'dropbox']

export const COLORS = {
  safe: '#4DB2FF',
  warn: '#E8C547',
  danger: '#FF7A1A',
  muted: '#8f8f8f',
}

function shannonEntropy(text) {
  if (!text) return 0
  const counts = {}
  for (const ch of text) counts[ch] = (counts[ch] || 0) + 1
  return Object.values(counts).reduce((sum, n) => sum - (n / text.length) * Math.log2(n / text.length), 0)
}

export function parseUrl(raw) {
  const low = String(raw).trim().toLowerCase()
  if (!low) return null
  let u
  try {
    u = new URL(low.includes('://') ? low : `http://${low}`)
  } catch {
    return null
  }
  const host = u.hostname || ''
  if (!host.includes('.') && !/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return null
  const path = u.pathname === '/' ? '' : u.pathname
  const query = u.search.replace(/^\?/, '')
  const ip = /^\d{1,3}(\.\d{1,3}){3}$/.test(host)
  const parts = host.split('.').filter(Boolean)
  const tld = parts.length ? parts[parts.length - 1] : ''
  const registeredDomain = parts.slice(-2).join('.')
  const features = {
    length: low.length,
    subdomains: ip ? 0 : Math.max(parts.length - 2, 0),
    isIp: ip,
    hasAt: low.includes('@'),
    hostHasHyphen: host.includes('-'),
    suspiciousWords: SUSPICIOUS_WORDS.reduce((n, w) => n + low.split(w).length - 1, 0),
    tld,
    suspiciousTld: SUSPICIOUS_TLDS.includes(tld),
    https: u.protocol === 'https:',
    shortener: SHORTENERS.includes(host),
    brand: BRANDS.find((b) => low.includes(b) && !registeredDomain.includes(b)) || null,
    punycode: host.includes('xn--'),
    entropy: shannonEntropy(low),
    digitsInHost: (host.match(/\d/g) || []).length,
    www: host.startsWith('www.'),
    pathDepth: path.split('/').filter(Boolean).length,
  }
  return { features, scheme: `${u.protocol}//`, host, path, query }
}

export function riskWeights(f, query) {
  return [
    ['Brand name in the wrong place', f.brand ? 2 : 0],
    ['Words that try to rush you', Math.min(f.suspiciousWords, 3) * 1.1],
    ['Numbers instead of a name', f.isIp ? 2.5 : 0],
    ['@ sign in the link', f.hasAt ? 1.8 : 0],
    ['Look-alike letters', f.punycode ? 2 : 0],
    ['Unusual domain ending', f.suspiciousTld ? 1.3 : 0],
    ['Shortened link', f.shortener ? 1.2 : 0],
    ['Too many subdomains', f.subdomains >= 2 ? 0.9 : 0],
    ['Hyphens in the site name', f.hostHasHyphen ? 0.9 : 0],
    ['No secure connection', !f.https ? 0.8 : 0],
    ['Very long link', f.length > 75 ? 0.8 : 0],
    ['Many numbers in the name', f.digitsInHost > 3 ? 0.7 : 0],
    ['Random-looking letters', f.entropy > 4.6 ? 0.6 : 0],
    ['Starts with www', f.www ? -0.6 : 0],
    ['Simple home page link', f.pathDepth === 0 && !query ? -0.4 : 0],
  ].filter(([, w]) => w !== 0)
}

export function localProbability(parsed) {
  const z = riskWeights(parsed.features, parsed.query).reduce((sum, [, w]) => sum + w, -2.2)
  return 1 / (1 + Math.exp(-z))
}

const SHORT_REASONS = {
  brand: (f) => `Pretends to be ${f.brand.charAt(0).toUpperCase()}${f.brand.slice(1)}`,
  suspiciousWords: () => 'Uses words like "login" or "verify"',
  suspiciousTld: (f) => `Ends in .${f.tld}, a cheap scam domain`,
  isIp: () => 'Uses numbers instead of a site name',
  hostHasHyphen: () => 'Site name is joined with hyphens',
  hasAt: () => 'Has a hidden @ trick in the link',
  subdomains: () => 'Hides the real site behind extra words',
  length: () => 'Very long link that hides where it goes',
  entropy: () => 'Contains random-looking letters',
  digitsInHost: () => 'Lots of numbers in the site name',
  https: () => 'No secure connection (no https)',
  shortener: () => 'Short link that hides the real address',
  punycode: () => 'Uses letters that copy English ones',
}

function warningFlags(f) {
  return [
    ['brand', !!f.brand],
    ['suspiciousWords', f.suspiciousWords > 0],
    ['suspiciousTld', f.suspiciousTld],
    ['isIp', f.isIp],
    ['hostHasHyphen', f.hostHasHyphen],
    ['hasAt', f.hasAt],
    ['subdomains', f.subdomains >= 2],
    ['length', f.length > 75],
    ['entropy', f.entropy > 4.6],
    ['digitsInHost', f.digitsInHost > 3],
    ['https', !f.https],
    ['shortener', f.shortener],
    ['punycode', f.punycode],
  ].filter(([, on]) => on).map(([key]) => key)
}

function goodSigns(f) {
  return [
    !f.brand && 'No fake brand names in the address',
    !f.suspiciousTld && `Normal domain ending (.${f.tld})`,
    f.suspiciousWords === 0 && 'No "login" or "verify" bait words',
    f.https && 'Uses a secure connection (https)',
    !f.isIp && 'Has a real site name, not numbers',
    !f.shortener && 'Not hidden behind a short link',
  ].filter(Boolean)
}

function clamp(v) {
  return Math.max(0, Math.min(100, Math.round(v)))
}

export function buildReport(raw, probability, knownSite = null, checkReasons = [], lookalike = null, sharedHosting = null) {
  const parsed = parseUrl(raw)
  if (!parsed) return null
  const f = parsed.features
  const score = Math.round(probability * 100)
  const phishing = probability >= 0.5
  const level = score >= 70 ? 'Dangerous' : score >= 30 ? 'Suspicious' : 'Safe'
  const color = score >= 70 ? COLORS.danger : score >= 30 ? COLORS.warn : COLORS.safe
  const flags = warningFlags(f)
  const good = goodSigns(f)
  const risky = score >= 30

  let why = (risky ? flags.map((k) => SHORT_REASONS[k](f)) : good).slice(0, 3).map((text) => ({
    text,
    good: !risky,
  }))
  for (const text of good) {
    if (!risky || why.length >= 3) break
    why.push({ text, good: true })
  }
  const blocklisted = checkReasons.includes('blocklist')
  if (blocklisted) {
    why = [{ text: 'Reported as phishing on the OpenPhish list', good: false }, ...why.filter((item) => !item.good)].slice(0, 3)
  } else if (lookalike) {
    why = [{ text: `Copies the name of ${lookalike.brand}`, good: false }, ...why.filter((item) => !item.good)].slice(0, 3)
  } else if (checkReasons.includes('old_domain_with_valid_certificate')) {
    why = [{ text: 'Website has been registered for many years', good: true }, ...why].slice(0, 3)
  } else if (checkReasons.includes('very_new_domain')) {
    why = [{ text: 'Website was registered less than a month ago', good: false }, ...why].slice(0, 3)
  }
  if (knownSite && !blocklisted) {
    why = [
      { text: knownSite.rank ? `Popular website (${knownSite.domain})` : `Real ${knownSite.name} website (${knownSite.domain})`, good: true },
      ...(knownSite.shared_content
        ? [{ text: `Anyone can share files or pages on ${knownSite.name}`, good: false }]
        : []),
      ...good.slice(0, knownSite.shared_content ? 1 : 2).map((text) => ({ text, good: true })),
    ]
  }

  if (sharedHosting) {
    why = [
      { text: `Page on ${sharedHosting.service}, where anyone can make a free page`, good: false },
      { text: 'The address alone cannot show if the page is real or fake', good: false },
      ...good.slice(0, 1).map((text) => ({ text, good: true })),
    ]
  }

  const reasonNames = flags.slice(0, 3).map((k) => SHORT_REASONS[k](f).toLowerCase())
  const knownSummary = knownSite
    ? knownSite.shared_content
      ? `This link goes to the real ${knownSite.name} website. But people can share their own files and pages on ${knownSite.name}, so what you open could still be a scam.`
      : knownSite.rank
        ? `This link goes to ${knownSite.domain}, one of the most visited websites in the world.`
        : `This link goes to the real ${knownSite.name} website (${knownSite.domain}), a well-known site.`
    : null
  const summary = sharedHosting && !blocklisted && !lookalike
    ? `This page is on ${sharedHosting.service}, a service where anyone can make a free page. Real people and scammers both use it, so a link alone cannot tell which one this is. Check the page yourself before you trust it.`
    : blocklisted
    ? 'This exact link or website is on the OpenPhish list of phishing pages that were reported in the last few hours. Do not open it.'
    : lookalike
      ? `This website copies the name of ${lookalike.brand}, but it is not the real ${lookalike.brand} website. This is a common phishing trick.`
      : knownSummary ?? (phishing
    ? `This link looks like a phishing site. We found that it ${reasonNames.join(', ')}.`
    : flags.length
      ? 'This link looks real. A few small warning signs were found, but not enough to call it phishing.'
      : 'We found no warning signs in this address.')

  const weights = riskWeights(f, parsed.query).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))
  const maxWeight = Math.max(2.5, ...weights.map(([, w]) => Math.abs(w)))
  const impact = (weights.length ? weights : [['No warning signs found', -0.3]]).slice(0, 7).map(([label, w]) => ({
    label,
    points: `${w > 0 ? '+' : '−'}${Math.round(Math.abs(w) * 10)}`,
    width: (Math.abs(w) / maxWeight) * 100,
    raises: w > 0,
  }))

  const categories = [
    ['Fake brand', clamp((f.brand || lookalike ? 85 : 0) + (f.punycode ? 15 : 0))],
    ['Urgent words', clamp(f.suspiciousWords * 34)],
    ['Odd domain', clamp((f.suspiciousTld ? 45 : 0) + (f.isIp ? 55 : 0) + (f.hostHasHyphen ? 20 : 0) + f.digitsInHost * 6)],
    ['Hidden path', clamp((f.length > 75 ? 35 : f.length / 3) + f.subdomains * 18 + (f.hasAt ? 40 : 0) + (f.shortener ? 40 : 0))],
    ['Weak security', clamp((f.https ? 0 : 70) + (f.entropy > 4.6 ? 30 : 0))],
  ].map(([name, value]) => ({ name, value }))

  const hostRisky = f.isIp || f.hostHasHyphen || f.suspiciousTld || f.punycode || !!f.brand || f.subdomains >= 2 || f.digitsInHost > 3
  const pathRisky = /(login|signin|verify|account|update|secure|bank|confirm|password|wallet|free|bonus|paypal|apple)/.test(parsed.path)
  const queryRisky = /(login|signin|verify|account|update|secure|bank|confirm|password|wallet|session|token)/.test(parsed.query)
  const parts = [
    { text: parsed.scheme, risky: !f.https },
    { text: parsed.host, risky: hostRisky },
  ]
  if (parsed.path) parts.push({ text: parsed.path, risky: pathRisky })
  if (parsed.query) parts.push({ text: `?${parsed.query}`, risky: queryRisky })

  const sharedTodo = [
    `The website is the real ${knownSite?.name}, but the file or page you open may have been made by anyone.`,
    'Never type your password, OTP or card number into a form or page that was shared with you.',
    'If the page asks you to log in again or to pay, close it and open the website yourself.',
  ]
  const hostingTodo = [
    'Check who made the page. Is it a person or a shop you know and expect?',
    'Never type your password, OTP or card number on a page like this.',
    'If someone sent this link to you, ask them on another app if they really sent it.',
  ]
  const unverified = !!sharedHosting && !blocklisted && !lookalike
  const todo = unverified ? hostingTodo : knownSite?.shared_content ? sharedTodo : phishing
    ? [
        'Do not open this link, and do not type any password, OTP or card number on it.',
        'If you already entered details, change that password now and call your bank.',
        'Delete the message it came in, and warn the person who sent it if you know them.',
      ]
    : [
        'Still check that the address in your browser is exactly the site you expect.',
        'Never share an OTP or PIN, even on a real site, if someone asked you to by message.',
        'Something feels wrong? Trust that feeling and go to the site by typing its name yourself.',
      ]

  return {
    url: raw,
    knownSite,
    score,
    level,
    color,
    verdict: unverified ? 'Unverified' : phishing ? 'Phishing' : 'Legitimate',
    sharedHosting,
    summary,
    whyTitle: score >= 70 ? 'Why this link is dangerous' : score >= 30 ? 'Why this link looks suspicious' : 'Why this link looks safe',
    why,
    impact,
    categories,
    parts,
    todo,
  }
}
