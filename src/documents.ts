// The pages next to the chat: the profile, what happens to the chat in short, and the privacy notice. They fill the placeholders in page.html.
// Apart from render.ts, because the chat page carries everything that file imports.
import { later } from '../content/languages-later.ts'
import { privacy, summary } from '../content/privacy.ts'
import { profile } from '../content/profile.ts'
import { site } from '../content/site.ts'
import { base, chatKey, noticePaths, paths, profilePaths, summaryPaths, ui } from './config.ts'
import { common, escape, info, linked, newTab, pick, preview, switcher, whole } from './render.ts'
import type { Job, Lang, School } from './types.ts'

const month = (when: string, lang: Lang) => (when.length === 4
  ? when
  : new Date(`${when}-15`).toLocaleDateString(lang, { month: 'short', year: 'numeric' }))

const icons: Record<string, string> = {
  // Any other link gets a chain.
  GitHub: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  X: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  LinkedIn: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
}
const chain = '<path class="line" d="M10 14a4 4 0 0 0 6 0l3.5-3.5a4 4 0 0 0-5.5-5.5L12.500 6.5M14 10a4 4 0 0 0-6 0l-3.5 3.5a4 4 0 0 0 5.5 5.5L11.500 17.5"/>'
const social = (lang: Lang) => site.links.map(({ label, href }) => `<li><a href="${escape(href)}" title="${escape(label)}" target="_blank" rel="me noopener"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${icons[label] ? `<path d="${icons[label]}"/>` : chain}</svg><span class="sr-only">${escape(label)}</span>${newTab(lang)}</a></li>`).join('')

const job = ({ company, place, roles }: Job, lang: Lang) => `<li>
          <h3>${pick(company, lang)}</h3>
          ${place ? `<p class="small">${pick(place, lang)}</p>` : ''}
          ${roles.map(({ title, from, to, what }) => `<div class="entry">
            <h4>${pick(title, lang)}</h4>
            <p class="small"><time>${month(from, lang)} – ${to ? month(to, lang) : later[lang].pages.now}</time></p>
            <p>${whole(pick(what, lang))}</p>
          </div>`).join('\n          ')}
        </li>`

const school = ({ name, degree, year }: School, lang: Lang) => `<li>
          <h3>${pick(name, lang)}</h3>
          ${degree ? `<p>${pick(degree, lang)}</p>` : ''}
          <p class="small"><time>${pick(year, lang)}</time></p>
        </li>`

const profileBody = (lang: Lang) => `<article class="column profile">
      <div class="card">
        <img class="avatar" src="${base}images/portrait.webp" alt="" width="136" height="136" />
        <h1>${escape(site.name)}</h1>
        <p>${escape([site.job, site.place].flatMap(text => text?.[lang] ?? []).join(', '))}</p>
        <p><a id="mail" data-user="${site.email.user}" data-host="${site.email.host}">${site.email.user} [at] ${site.email.host}</a></p>
        <ul class="social">${social(lang)}</ul>
      </div>
      <section><h2>${later[lang].pages.about}</h2>${profile.about.map(text => `<p>${whole(escape(text[lang]))}</p>`).join('')}</section>
      <section><h2>${later[lang].pages.jobs}</h2><ul>${profile.jobs.map(entry => job(entry, lang)).join('')}</ul></section>
      <section><h2>${later[lang].pages.schools}</h2><ul>${profile.schools.map(entry => school(entry, lang)).join('')}</ul></section>
      ${profile.tools ? `<section><h2>${later[lang].pages.tools}</h2><p>${pick(profile.tools, lang)}</p></section>` : ''}
      ${profile.cv ? `<a class="action" href="${base}${profile.cv.file.slice(1)}" target="_blank" rel="noopener">
        <svg viewBox="0 0 24 30" width="24" height="30" aria-hidden="true"><path d="M3.5 1H15l8 8v16.5a3.5 3.5 0 0 1-3.5 3.5h-16A3.5 3.5 0 0 1 1 25.5v-21A3.5 3.5 0 0 1 3.5 1ZM15 1v8h8M7 16h10M7 21h7"/></svg>
        <span><b>${profile.cv.file.slice(1)}</b><span class="small">${escape(profile.cv.about[lang])}</span></span>${newTab(lang)}</a>` : ''}
      <button type="button" class="action" id="clear" data-key="${chatKey}" data-sure="${escape(later[lang].pages.clearSure)}" hidden>
        <svg viewBox="0 0 20 20" width="24" height="24" aria-hidden="true"><path d="M3 5.5h14M8 5.5V3h4v2.5M5 5.5l.8 11.5h8.4L15 5.5M8.3 8.8v5M11.7 8.8v5"/></svg>
        ${later[lang].pages.clear}</button>
    </article>`

// A conversation, a paper plane, a cookie, a bin.
const points = [
  'M4 4.5h16v11H11l-4.5 4v-4H4zM8 8.5h8M8 11.5h5',
  'M21 3 3 10.5l6.5 3L12.5 20zM21 3 9.5 13.5',
  'M12 3.5a8.5 8.5 0 1 0 8.5 8.5 3 3 0 0 1-3.5-3.5 3.5 3.5 0 0 1-5-5zM8.5 10v.01M9.5 15.5v.01M14.5 14.500v.01',
  'M4 7h16M9.5 7V4h5v3M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5',
]
/** The last line of that page. */
const credit = (lang: Lang) => (site.credit ? linked(later[lang].pages.made, 'href="https://egemenkar.github.io/bubblefolio/" target="_blank" rel="noopener"') : '')
const summaryBody = (lang: Lang) => `<article class="column summary">
      <div>${info(48)}</div>
      <h1>${summary[lang].title}</h1>
      <ul>${summary[lang].points.map((text, i) => `<li><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="${points[i]}"/></svg>${whole(escape(text))}</li>`).join('')}</ul>
      <a href="${noticePaths[lang]}">${summary[lang].more}</a>
      ${site.credit ? `<p class="credit">${credit(lang)}</p>` : ''}
    </article>`

const noticeBody = (lang: Lang) => `<article class="column notice"><div>
      <h1>${privacy[lang].title}</h1>
      <p class="date">${privacy[lang].date}</p>
      ${privacy[lang].sections.map(([heading, text]) => `<h2>${escape(heading)}</h2>\n      <p>${whole(escape(text))}</p>`).join('\n      ')}
    </div></article>`

export const documents: { paths: Record<Lang, string>, title: (lang: Lang) => string, body: (lang: Lang) => string }[] = [
  { paths: profilePaths, title: lang => `${site.name} — ${ui.profile[lang]}`, body: profileBody },
  { paths: summaryPaths, title: lang => `${summary[lang].title} — ${site.name}`, body: summaryBody },
  { paths: noticePaths, title: lang => `${privacy[lang].title} — ${site.name}`, body: noticeBody },
]

export function renderDocument(template: string, lang: Lang, { paths: own, title, body }: typeof documents[number]) {
  const parts: Record<string, string> = {
    head: `${preview(lang, title(lang), own)}
    ${common}`,
    chatPath: paths[lang],
    back: later[lang].pages.back,
    languages: switcher(own, lang),
    content: body(lang),
  }
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(/\{\{(\w+)\}\}/g, (_, key) => parts[key] ?? '')
}
