// English: what the chat page carries. Everything else it says is in en.later.ts.
// To add a language, copy both files, translate them and add them to the two lists in content/ (languages.ts and
// languages-later.ts). The type checker then names every text that is still missing one.
export const en = {
  /** The addresses of the pages next to the chat. */
  slugs: { profile: 'profile', summary: 'about-this-chat', notice: 'privacy' },
  ui: {
    typing: 'typing…',
    today: 'Today',
    /** At the top of the chat, in two lines of about the same length. It has to be true: the chat is not encrypted. */
    note: 'This chat stays in your browser. Only a\nmessage you send reaches me, with your email.',
    more: 'Learn more',
    thread: 'Conversation',
    choices: 'Questions you can ask',
    /** In the text box: before a question, and before a message. */
    question: 'Ask a question',
    message: 'Write a message',
    address: 'Your email address',
    addressExample: 'you@example.com',
    send: 'Send',
    sending: 'Sending…',
    delivered: 'Delivered',
    notDelivered: 'Not delivered',
    retry: 'Try again',
    byEmail: 'Send as email',
    language: 'Language',
    newTab: 'opens in a new tab',
    profile: 'Profile',
    /** The last choice on offer, always there. `sorry` in the other file names it, too. */
    leave: 'I’d like to leave a message',
    listening: 'Go ahead, it lands on my phone. I’ll ask for your email at the end, so I can write back.',
    /** For someone who has given an address before. {email} is replaced; the link opens the address step. */
    listeningTo: 'Go ahead, it lands on my phone. I’ll write back to {email}. Not your email? [Change it](#email).',
    askAddress: 'Got it. I need your email address to write back.',
    invalid: 'That doesn’t look like an email address.',
    cancel: 'Never mind',
    cancelled: 'No problem, nothing was sent.',
    done: 'It’s on my phone, thank you. I’ll write back to {email}.',
    /** Also when they leave the address as it was. */
    changed: 'OK, I’ll write back to {email}.',
    again: 'Got this one too.',
    failed: 'That one didn’t reach me, the problem is on my side. Try again, or send it as an email.',
    /** One short line; the part in brackets links to the privacy notice. */
    consent: 'I have read the [privacy notice] and I consent.',
    consentMissing: 'Please tick the box above to send it.',
  },
}
export type Language = typeof en
