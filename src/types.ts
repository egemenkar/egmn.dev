// The shape of everything in content/. Fields with a question mark can be left out.
import type { languages } from '../content/languages.ts'
import type { Language } from './languages/en.ts'

export type { Ways } from './languages/types.ts'

export type Lang = keyof typeof languages
/** One text in every language of the site. */
export type Text = Record<Lang, string>

export interface Link {
  label: string
  note?: string
  href: string
}
export interface Site {
  /** Without a slash at the end. A folder is fine, too: https://name.github.io/folder */
  url: string
  name: string
  /** Under the name, together with the place. */
  job: Text
  place?: Text
  email: { user: string, host: string }
  /** On the profile. LinkedIn, GitHub and X have an icon of their own. */
  links: Link[]
  noticeVersion: string
  analytics: boolean
  credit: boolean
}

export interface Search {
  title: string
  /** 70 to 200 letters. */
  description: Text
  company?: string
  /** Two letters. */
  country?: string
}

export interface Row {
  label: Text | string
  note?: Text | string
  href?: Text | string
}
/** One bubble: a text, a list of rows or dated steps. */
export type Bubble = Text | { rows: Row[] } | { steps: { when: string, what: Text }[] }
export interface Topic {
  /**
   * The usual ones are about, work, journey, projects, next and links: for those, the languages already know many ways
   * of asking. Any other name works as well.
   */
  id: string
  /** What the visitor sends by picking it. */
  ask: Text
  answer: Bubble[]
}
export interface Small {
  id: string
  ask?: Text
  answer: Text
}
export type Wording = Partial<Record<keyof Language['ui'], Text>>

export interface Job {
  company: Text | string
  place?: Text
  /** Months as 2025-02, or just years. No end: still there. */
  roles: { title: Text | string, from: string, to?: string, what: Text }[]
}
export interface School {
  name: Text | string
  degree?: Text | string
  /** Year of graduation, or something like "Final year". */
  year: Text | string
}
export interface Profile {
  about: Text[]
  jobs: Job[]
  schools: School[]
  tools?: Text | string
  /** A file in public/, offered at the end of the page. */
  cv?: { file: string, about: Text }
}

export type Summary = Record<Lang, { title: string, points: string[], more: string }>
export type Notice = Record<Lang, { title: string, date: string, sections: [heading: string, text: string][] }>
