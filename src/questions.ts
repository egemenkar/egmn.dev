// Recognises questions that visitors type instead of picking one. No AI: a text either comes close to one of the known
// ways of asking or it does not. chat.ts loads this file when someone starts to write, so the page itself stays small.
// It has to be complete in itself: it must not import anything that the page is made of, except types.
import { later } from '../content/languages-later.ts'
import { filler as names, small as own, ways as ownWays } from '../content/questions.ts'
import { attachMenu, type Entry } from './menu.ts'
import type { Lang, Text, Topic } from './types.ts'

const langs = Object.keys(later) as Lang[]
const each = (make: (lang: Lang) => string) => Object.fromEntries(langs.map(lang => [lang, make(lang)])) as Text

/** The answer to everything else. */
export const sorry = each(lang => later[lang].sorry)
/** After too many messages in a row. */
export const busy = each(lang => later[lang].busy)
/** The address looks fine, but its domain takes no mail. */
export const unreachable = each(lang => later[lang].unreachable)

/** The site's own small answers, then the ones that come with the languages. */
export const small = [
  ...own,
  ...Object.keys(later[langs[0]!].small).filter(id => !own.some(answer => answer.id === id)).map(id => ({
    id,
    ask: later[langs[0]!].small[id]!.ask ? each(lang => later[lang].small[id]!.ask!) : undefined,
    answer: each(lang => later[lang].small[id]!.answer),
  })),
].map(({ id, ask, answer }) => ({ id, ask, answer: [answer] }) as Topic)

/** Opens the list of questions when `field` starts with /. */
export const menu = (field: HTMLTextAreaElement, entries: (small: Topic[]) => Entry[]) =>
  attachMenu(field, () => entries(small.filter(({ ask }) => ask)), plain)

/** Small letters without accents, ß as ss. */
function plain(text: string) {
  return text.toLocaleLowerCase('tr').normalize('NFD').replace(/ı/g, 'i').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N} ]/gu, '')
}
const filler = new Set([names, ...langs.map(lang => later[lang].filler)].join(' ').split(' ').map(plain))
/** Without filler and spaces: people leave those out or put in one too many. */
const core = (text: string) => plain(text.replace(/\s+/g, ' ')).split(' ').filter(word => !filler.has(word)).join('')

/** How many letters are wrong, missing, too many or swapped with the next one. */
function mistakes(a: string, b: string) {
  let before: number[] = []
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + Number(a[i - 1] !== b[j - 1]))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j]!, before[j - 2]! + 1)
    }
    before = row
    row = next
  }
  return row[b.length]!
}

interface Way {
  to: string
  way: string
}
function closest(text: string, ways: Way[]) {
  if (!text) return 'hello' // nothing but a greeting
  let best: { to: string, wrong: number } | undefined
  for (const { to, way } of ways) {
    const allowed = Math.floor(way.length / 6) // none in short words: "mesaj 2" is not "mesaj"
    if (Math.abs(way.length - text.length) > allowed) continue
    const wrong = mistakes(way, text)
    if (wrong <= allowed && wrong < (best?.wrong ?? Infinity)) best = { to, wrong }
  }
  return best?.to
}

let ways: Way[] | undefined
const and = new RegExp(`[?!\\n]+|[.,;:]+(?=\\s|$)|\\s(?:${langs.map(lang => later[lang].and).join('|')})\\s`, 'i')

/**
 * The names of the topics and small answers someone is asking for, out of the `topics` on offer and `small`.
 * Nothing at all if even one part of the text is something else: then it is a message.
 */
export function find(text: string, topics: Pick<Topic, 'id' | 'ask'>[]): string[] | undefined {
  ways ??= [...topics, ...small].flatMap(({ id, ask }) =>
    [...Object.values<string>(ask ?? {}), ...[ownWays, ...langs.map(lang => later[lang].ways)].flatMap(list => list[id]?.split(',') ?? [])]
      .map(way => ({ to: id, way: core(way) })).filter(({ way }) => way))
  const found = text.split(and).filter(part => plain(part).trim()).map(part => closest(core(part), ways!))
  if (!found.length || found.includes(undefined)) return undefined
  if (found.includes('write')) return ['write']
  const unique = [...new Set(found as string[])]
  return unique.length > 1 ? unique.filter(to => to !== 'hello') : unique
}
