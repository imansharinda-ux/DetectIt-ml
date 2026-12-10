export const CASES = [
  {
    title: 'I only opened the link',
    risk: 'LOW RISK',
    tone: 'blue',
    steps: [
      ['Close the page', 'Close the tab without typing anything or tapping any buttons on it.'],
      ["Don't download anything", 'If the page started a download or asked you to install an app, cancel it and delete the file.'],
      ['Update your browser', 'Updates fix security holes that scam pages sometimes try to use.'],
      ['Report the message', 'Report and delete the message the link came in, so the sender can be blocked.'],
    ],
  },
  {
    title: 'I typed my password',
    risk: 'HIGH RISK',
    tone: 'orange',
    steps: [
      ['Change that password now', 'Go to the real site by typing its address yourself, not through the link, and change your password.'],
      ['Change it everywhere you reused it', 'Scammers try the same email and password on other sites.'],
      ['Turn on two-step login', 'Add a code from SMS or an app so a stolen password alone is not enough.'],
      ['Sign out of other devices', 'Most sites have an option to log out every other session.'],
      ['Watch for alerts', "Look out for login or password-change emails you didn't expect."],
    ],
  },
  {
    title: 'I gave card details or an OTP',
    risk: 'URGENT',
    tone: 'orange',
    steps: [
      ['Call your bank right now', 'Use the number on the back of your card and ask them to block it.'],
      ['Check recent transactions', "Tell the bank about every payment you don't recognise."],
      ['Change your online banking password', "Type the bank's address yourself to log in."],
      ['Never share another OTP', 'Scammers often call back pretending to be the bank. Hang up and call the bank yourself.'],
      ['Keep the evidence', 'Save screenshots of the message, the link and any payments for the bank and police.'],
    ],
  },
  {
    title: 'I downloaded a file or app',
    risk: 'HIGH RISK',
    tone: 'orange',
    steps: [
      ['Disconnect from the internet', 'Turn off Wi-Fi and mobile data to stop the app sending your data.'],
      ["Don't open the file", 'Delete it, and uninstall any app you installed from the link.'],
      ['Check app permissions', 'On Android, remove any unknown app that has Accessibility or SMS permission.'],
      ['Run a security scan', 'Use a trusted antivirus or the built-in Play Protect / Windows Security scan.'],
      ['Change important passwords', 'Use a different, clean device to change your email and banking passwords.'],
    ],
  },
]

export const REPORT_TO = [
  ['Your bank', 'Call the number on the back of your card.'],
  ['Sri Lanka CERT', 'Report phishing at cert.gov.lk so others are warned.'],
  ['Where you got the link', 'Report the message on WhatsApp, Facebook or SMS so the sender is blocked.'],
]

export const TAKEOVER_SIGNS = [
  "Password reset emails you didn't ask for",
  "Logins from places or devices you don't know",
  'Friends get strange messages from you',
  "Payments you didn't make",
]
