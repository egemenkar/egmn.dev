// Who this site is about, and its settings. Every text comes in each language of the site.
import type { Search, Site } from '../src/types.ts'

export const site: Site = {
  url: 'https://www.egmn.dev', // Vercel's primary domain (egmn.dev redirects here)
  name: 'Egemen Kar',
  job: { en: 'Head of Frontend', tr: 'Head of Frontend' },
  place: { en: 'Istanbul', tr: 'İstanbul' },

  // Kept in two parts so the address is never in the page as plain text.
  email: { user: 'egemenkar', host: 'gmail.com' },
  links: [
    { label: 'LinkedIn', note: 'in/egemen-kar', href: 'https://linkedin.com/in/egemen-kar' },
    { label: 'GitHub', note: 'egemenkar', href: 'https://github.com/egemenkar' },
    { label: 'X', note: '@egmndev', href: 'https://x.com/egmndev' },
  ],

  /** Goes with every message, to show which text was agreed to. Change it when the notice in privacy.ts changes. */
  noticeVersion: '2026-12-24',
  /** Counts visits with Simple Analytics. Its two addresses also have to be allowed in vercel.json. */
  analytics: true,
  /** The last line of the page about the chat: "Made with bubblefolio". */
  credit: true,
}

/** For search engines, browser tabs and link previews. */
export const search: Search = {
  title: 'Egemen Kar — Head of Frontend',
  description: {
    en: 'Head of Frontend, developer and law student in Istanbul. Eleven years a naval officer before that. Ask a question, or write and it goes straight to my phone.',
    tr: 'İstanbul’da yaşayan Head of Frontend, yazılımcı ve hukuk öğrencisi. Öncesinde 11 yıl deniz subayı. Bir soru sorun ya da yazın, doğrudan telefonuma düşsün.',
  },
  company: 'The Despatch Company',
  country: 'TR',
}
