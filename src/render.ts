// Content to HTML. Used by the page while chatting and by the build for the static pages.
import { hello, intro, topics } from '../content/chat.ts'
import { later } from '../content/languages-later.ts'
import { search, site } from '../content/site.ts'
import { base, langs, noticePaths, paths, profilePaths, summaryPaths, ui } from './config.ts'
import type { Bubble, Lang, Row, Text } from './types.ts'

export const escape = (text: string) =>
  text.replace(/[&<>"']/g, sign => `&#${sign.charCodeAt(0)};`)

export const newTab = (lang: Lang) => `<span class="sr-only"> (${ui.newTab[lang]})</span>`

// Keeps e-posta, e-commerce and 5/2-f on one line: a word joiner after the hyphen.
export const whole = (text: string) => text.replace(/\b[e\d]-(?=\p{L})/giu, '$&\u2060')

/** Escapes a text. [label](https://address) becomes a link, [label](#profile) one to the profile, [label](#email) a button that changes the address. */
export const rich = (text: string, lang: Lang) =>
  whole(escape(text)).replace(/\[([^\]]+)\]\((https:[^)\s]+|#profile|#email)\)/g, (_, label, href) => (href === '#email'
    ? `<button type="button" class="change">${label}</button>`
    : href === '#profile' ? `<a href="${profilePaths[lang]}">${label}</a>` : `<a href="${href}" target="_blank" rel="noopener">${label}${newTab(lang)}</a>`))

export const pick = (text: Text | string, lang: Lang) => escape(typeof text === 'string' ? text : text[lang])

function row({ label, note, href }: Row, lang: Lang) {
  const inside = `<b>${pick(label, lang)}</b>${note ? `<span>${pick(note, lang)}</span>` : ''}`
  return `<li>${href ? `<a href="${pick(href, lang)}" target="_blank" rel="me noopener">${inside}${newTab(lang)}</a>` : inside}</li>`
}

export function bubble(content: Bubble, lang: Lang): string {
  if ('rows' in content) return `<ul class="rows">${content.rows.map(entry => row(entry, lang)).join('')}</ul>`
  if ('steps' in content) {
    return `<ol class="steps">${content.steps.map(({ when, what }) => `<li><time>${when}</time><span>${escape(what[lang])}</span></li>`).join('')}</ol>`
  }
  return `<p>${rich(content[lang], lang)}</p>`
}

// ---------------------------------------------------------------- static pages

/** The full address of a page or file of this site. */
export const full = (path: string) => new URL(path, site.url).href
export const alternates = (group: Record<Lang, string>) => (langs.length > 1
  ? `${langs.map(l => `<link rel="alternate" hreflang="${l}" href="${full(group[l])}" />`).join('\n    ')}\n    <link rel="alternate" hreflang="x-default" href="${full(group[langs[0]!])}" />`
  : '')
/** EN, TR and so on: the same page in the other languages. */
export const switcher = (group: Record<Lang, string>, lang: Lang) => (langs.length > 1
  ? `<nav aria-label="${ui.language[lang]}">${langs.map(l => `<a href="${group[l]}" lang="${l}" hreflang="${l}" aria-label="${l.toUpperCase()}, ${later[l].name}"${l === lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}</a>`).join('')}</nav>`
  : '')
/** In the head of every page. */
export const common = `<link rel="manifest" href="${base}site.webmanifest" />`

/** The picture for shared links. `npm run images` draws one for each language. */
export const cardFile = (lang: Lang) => (lang === langs[0] ? 'og-image.png' : `og-image-${lang}.png`)
/** What search engines and apps show of a page: title, description and picture. */
export const preview = (lang: Lang, title: string, group: Record<Lang, string>) => `<title>${escape(title)}</title>
    <meta name="description" content="${escape(search.description[lang])}" />
    <link rel="canonical" href="${full(group[lang])}" />
    ${alternates(group)}
    <meta property="og:type" content="profile" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(search.description[lang])}" />
    <meta property="og:url" content="${full(group[lang])}" />
    <meta property="og:image" content="${full(base + cardFile(lang))}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="${later[lang].locale}" />
    <meta name="twitter:card" content="summary_large_image" />`

const head = (lang: Lang) => `${preview(lang, search.title, paths)}
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      'name': site.name,
      'url': site.url,
      'jobTitle': site.job[langs[0]!],
      ...search.company && { worksFor: { '@type': 'Organization', 'name': search.company } },
      ...site.place && { address: { '@type': 'PostalAddress', 'addressLocality': site.place[langs[0]!], 'addressCountry': search.country } },
      'sameAs': site.links.map(({ href }) => href),
    }).replaceAll('<', '\\u003c')}</script>`

/** The whole conversation at once, for readers and crawlers without JavaScript. */
const transcript = (lang: Lang) => [hello, ...intro.slice(0, 1)]
  .map(text => `<div class="bubble">${bubble(text, lang)}</div>`)
  .concat(topics.map(({ ask, answer }) => `<div class="bubble mine last"><h2>${escape(ask[lang])}</h2></div>
        ${answer.map(content => `<div class="bubble">${bubble(content, lang)}</div>`).join('\n        ')}`))
  .concat(`<div class="bubble">${escape(`${site.email.user} [at] ${site.email.host}`)}</div>`)
  .join('\n        ')

export const typingBubble = '<div class="bubble typing" aria-hidden="true"><i></i><i></i><i></i></div>'

/** Escapes a text and turns the part in [brackets] into a link. */
export const linked = (text: string, attributes: string) => escape(text).replace(/\[(.+)\]/, `<a ${attributes}>$1</a>`)

/** The line next to the consent box. */
export const agreement = (lang: Lang) => linked(ui.consent[lang], `href="${noticePaths[lang]}"`)

export const info = (size: number) => `<svg viewBox="0 0 24 24" width="${size}" aria-hidden="true"><path d="M3 12a9 9 0 0 0 18 0 9 9 0 0 0-18 0M12 11v5M12 8v.01"/></svg>`

/** The note at the top of the chat. */
export const note = (lang: Lang) => `${info(15)} ${whole(ui.note[lang])}\n<a href="${summaryPaths[lang]}">${ui.more[lang]}</a>`

/** The line under the name. The place leaves first when there is no room. */
export const status = (lang: Lang) => `<span>${escape(site.job[lang])}</span>${site.place ? `<span>, ${escape(site.place[lang])}</span>` : ''}`

/** Fills the placeholders in index.html. `lost` makes it the 404 page, which says that first. */
export function page(template: string, lang: Lang, lost?: Text) {
  const parts: Record<string, string> = {
    head: `${lost ? `<title>${escape(site.name)}</title>\n    <meta name="robots" content="noindex" />` : head(lang)}\n    ${common}`,
    name: escape(site.name),
    status: status(lang),
    profile: ui.profile[lang],
    profilePath: profilePaths[lang],
    languages: switcher(paths, lang),
    typing: typingBubble,
    transcript: transcript(lang),
    message: ui.question[lang],
    address: ui.address[lang],
    addressExample: ui.addressExample[lang],
    send: ui.send[lang],
    thread: ui.thread[lang],
    consent: agreement(lang),
  }
  return template
    .replace('<html lang="en">', `<html lang="${lang}"${lost ? ` data-lost="${escape(JSON.stringify(lost))}"` : ''}>`)
    .replace(/\{\{(\w+)\}\}/g, (_, key) => parts[key] ?? '')
}
