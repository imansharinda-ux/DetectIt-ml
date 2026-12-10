export const DOMAIN_EXAMPLES = [
  {
    label: 'Fake PayPal',
    pre: 'https://paypal.com.',
    domain: 'secure-login.xyz',
    post: '/account',
    fake: true,
    note: 'It starts with paypal.com, but the real site is secure-login.xyz. The words before it are only a decoration the scammer added.',
  },
  {
    label: 'Fake bank',
    pre: 'http://',
    domain: 'mybank-verify.top',
    post: '/otp?id=8842',
    fake: true,
    note: 'A bank name joined with hyphens and a cheap .top ending. Real banks use one short, well-known domain.',
  },
  {
    label: 'Real Google',
    pre: 'https://accounts.',
    domain: 'google.com',
    post: '/signin',
    fake: false,
    note: 'accounts is just a section of google.com, so this one is real. The part right before the first single / is google.com.',
  },
]

export const CHECKS = [
  {
    title: 'Read the real domain',
    text: 'Scammers put famous names at the start of the link. Only the part right before the first single slash tells you whose site it is.',
    bad: 'apple.com.id-check.top',
    good: 'apple.com/id',
  },
  {
    title: 'Look for swapped letters',
    text: 'A 1 for an l, rn for m, or letters from another alphabet that look English. Read the name slowly, letter by letter.',
    bad: 'paypa1.com · arnazon.com',
    good: 'paypal.com · amazon.com',
  },
  {
    title: 'A padlock is not proof',
    text: 'https and the padlock only mean the connection is private. Scam sites get them for free too, so they do not mean the site is honest.',
    bad: 'https://free-gift-claim.online',
    good: 'https + the right domain',
  },
  {
    title: 'Watch for odd endings',
    text: 'Cheap endings like .xyz, .top, .tk or .click are popular with scammers. Your bank will almost never use them.',
    bad: 'boc-update.xyz',
    good: 'boc.lk',
  },
  {
    title: 'Be careful with short links',
    text: 'bit.ly or tinyurl links hide where they really go. Paste them into DetectIt before you open them.',
    bad: 'bit.ly/3xYz9 from a stranger',
    good: 'a link you typed yourself',
  },
  {
    title: 'Pressure is a warning sign',
    text: 'Messages saying your account will be closed today, or that you have won a prize, want you to act before you think.',
    bad: '"Verify within 1 hour or lose access"',
    good: 'Call the company on its official number',
  },
  {
    title: 'Never type an OTP from a link',
    text: 'Banks and delivery companies never ask for your OTP, PIN or full card number through a link in a message.',
    bad: 'A form asking for your OTP',
    good: 'Type the site name yourself',
  },
  {
    title: 'Numbers instead of a name',
    text: 'A link that is only numbers, like 185.22.10.4, hides who owns the site. Real companies use a name.',
    bad: 'http://185.22.10.4/login',
    good: 'https://www.company.com',
  },
]
