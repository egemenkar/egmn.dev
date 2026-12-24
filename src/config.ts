// What follows from content/: the languages, the addresses of the pages, and the interface in every language.
import { wording } from '../content/chat.ts'
import { languages } from '../content/languages.ts'
import { site } from '../content/site.ts'
import type { Language } from './languages/en.ts'
import type { Lang, Text } from './types.ts'

export const langs = Object.keys(languages) as Lang[]
export const each = <T>(make: (lang: Lang) => T) => Object.fromEntries(langs.map(lang => [lang, make(lang)])) as Record<Lang, T>

/** / on a domain of its own, /folder/ in a folder. */
export const base = new URL(site.url).pathname.replace(/\/?$/, '/')
export const paths = each(lang => base + (lang === langs[0] ? '' : `${lang}/`))
const page = (slug: keyof Language['slugs']) => each(lang => `${paths[lang]}${languages[lang].slugs[slug]}/`)
export const profilePaths = page('profile')
/** The short version of the privacy notice, and the notice itself. */
export const summaryPaths = page('summary')
export const noticePaths = page('notice')

export const ui = {
  ...Object.fromEntries(Object.keys(languages[langs[0]!].ui).map(key => [key, each(lang => languages[lang].ui[key as keyof Language['ui']])])),
  ...wording,
} as Record<keyof Language['ui'], Text>

/** Where the browser keeps the conversation. The chat writes it, the profile can clear it. */
export const chatKey = 'chat'
