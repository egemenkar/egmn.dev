// Checks the finished pages in dist/. Run `npm run build` first.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { brotliCompressSync, constants } from 'node:zlib'
import { hello, topics } from '../content/chat.ts'
import { privacy, summary } from '../content/privacy.ts'
import { profile } from '../content/profile.ts'
import { site } from '../content/site.ts'
import { base, each, langs, noticePaths, paths, profilePaths, summaryPaths, ui } from '../src/config.ts'
import { agreement, cardFile, escape, full, note, rich } from '../src/render.ts'

/** A file by its address on the site; dist/ knows nothing about the folder a site may be in. */
const at = path => new URL(`../dist/${path.startsWith(base) ? path.slice(base.length) : path}`, import.meta.url)
const read = path => readFileSync(at(path), 'utf8')
const pages = each(lang => read(`${paths[lang]}index.html`))
const lost = read('404.html')
const address = `${site.email.user}@${site.email.host}`

test('each page is in its own language and starts by typing', () => {
  for (const lang of langs) {
    const html = pages[lang]
    assert.match(html, new RegExp(`<html lang="${lang}">`))
    assert.ok(html.includes(`<link rel="canonical" href="${full(paths[lang])}" />`))
    if (langs.length > 1) assert.match(html, new RegExp(`<a href="${paths[lang]}" lang="${lang}"[^>]* aria-current="page"`))
    else assert.doesNotMatch(html, /<nav|hreflang/)
    assert.match(html, /<div [^>]*id="thread"[^>]*>\s*<div class="bubble typing"/)
    assert.doesNotMatch(html.replace(/<script type="module">.*<\/script>/s, ''), /\{\{\w+\}\}/)
  }
})

test('the whole conversation can be read without JavaScript', () => {
  for (const lang of langs) {
    const transcript = pages[lang].match(/<noscript><div.*?<\/noscript>/s)[0]
    assert.ok(transcript.includes(escape(hello[lang])))
    for (const { ask } of topics) assert.ok(transcript.includes(escape(ask[lang])), ask[lang])
  }
})

test('rendering leaves the texts as written', () => {
  const lang = langs[0]
  // A word joiner keeps e-mail on one line; nothing else may change.
  assert.equal(rich('E-commerce, e-mail', lang).replaceAll('\u2060', ''), 'E-commerce, e-mail')
  assert.equal(rich('<img src=x>', lang), '&#60;img src=x&#62;')
  assert.equal(rich('[me](#profile)', lang), `<a href="${profilePaths[lang]}">me</a>`)
  assert.match(rich('[Shop](https://example.com/)', lang), /<a href="https:\/\/example\.com\/" target="_blank" rel="noopener">Shop/)
  assert.doesNotMatch(rich('[x](javascript:alert(1)) [y](http://example.com)', lang), /<a/)
  for (const l of langs) assert.match(rich(ui.listeningTo[l], l), /\{email\}.*<button type="button" class="change">[^<]+<\/button>/)
})

test('the page is one small file, and what recognises questions comes later', () => {
  const [later, ...others] = readdirSync(new URL('../dist/assets/', import.meta.url))
  assert.match(later, /^questions-.+\.js$/)
  assert.deepEqual(others, [])
  for (const html of [...Object.values(pages), lost]) {
    assert.deepEqual(html.match(/[\w./-]*\/assets\/[\w.-]+/g), [`${base}assets/${later}`])
    assert.doesNotMatch(html, /\/src\//)
    // The way Vercel compresses it. About this much arrives without waiting for the browser to answer; each language takes some 3 kB.
    const size = brotliCompressSync(html, { params: { [constants.BROTLI_PARAM_QUALITY]: 3 } }).length
    assert.ok(size < 15_000, `${size} bytes`)
  }
})

test('the browser runs the script of a page and no other', () => {
  const files = ['404.html', ...[paths, profilePaths, summaryPaths, noticePaths].flatMap(Object.values).map(path => `${path}index.html`)]
  for (const file of files) {
    const html = read(file)
    const allowed = html.match(/<meta http-equiv="Content-Security-Policy" content="script-src 'self' '(sha256-[^']+)'( https:\/\/scripts\.simpleanalyticscdn\.com)?" \/>/)
    const script = html.match(/<script type="module">(.*?)<\/script>/s)[1]
    assert.equal(allowed?.[1], `sha256-${createHash('sha256').update(script).digest('base64')}`, file)
    assert.equal(Boolean(allowed[2]), site.analytics, file)
    assert.ok(allowed.index < html.indexOf('<script'), file)
    assert.doesNotMatch(html.replace(script, ''), /\son\w+="/, `${file} has a script in an attribute`)
  }
})

test('consent is asked for, unticked, with the notice next to it', () => {
  for (const lang of langs) {
    const html = pages[lang]
    assert.match(html, /<input id="agree" type="checkbox" \/>/)
    assert.ok(html.includes(agreement(lang)))
    assert.ok(agreement(lang).includes(`<a href="${noticePaths[lang]}"`))
    const notice = read(`${noticePaths[lang]}index.html`)
    assert.match(notice, new RegExp(`<html lang="${lang}">`))
    assert.doesNotMatch(notice, /\{\{\w+\}\}|\/assets\/|\/src\//)
    assert.match(notice, new RegExp(`<a class="back" href="${paths[lang]}">`))
    assert.ok(notice.includes(site.noticeVersion), 'the notice names its version')
    assert.match(notice, /Telegram/)
    assert.equal(notice.match(/<h2>/g).length, privacy[lang].sections.length)
  }
  assert.equal(new Set(langs.map(lang => privacy[lang].sections.length)).size, 1)
  for (const lang of langs) {
    const html = read(`${summaryPaths[lang]}index.html`)
    assert.equal(summary[lang].points.length, 4) // one for each icon
    assert.ok(note(lang).includes(`<a href="${summaryPaths[lang]}"`))
    assert.ok(html.includes(`<a href="${noticePaths[lang]}">`))
    assert.ok(!html.includes(privacy[lang].sections[0][1]), 'the summary only links to the notice')
    assert.doesNotMatch(html, /\{\{\w+\}\}|undefined/)
    assert.doesNotMatch(ui.note[lang], /encrypt|şifre/i) // it is not
  }
})

test('the picture and name lead to the profile, and the profile back to the chat', () => {
  for (const lang of langs) {
    assert.ok(pages[lang].includes(`<a id="me" href="${profilePaths[lang]}"`))
    const html = read(`${profilePaths[lang]}index.html`)
    assert.match(html, new RegExp(`<html lang="${lang}">`))
    assert.match(html, new RegExp(`<a class="back" href="${paths[lang]}">`))
    assert.doesNotMatch(html, /\{\{\w+\}\}|\/assets\/|\/src\/|undefined|Invalid/)
    for (const { href } of site.links) assert.ok(html.includes(`href="${href}"`))
    assert.match(html, /<button [^>]*id="clear" data-key="chat" data-sure="[^"]+"/)
    if (profile.cv) assert.ok(html.includes(`href="${base}${profile.cv.file.slice(1)}"`) && !pages[lang].includes(profile.cv.file), 'the CV is on the profile only')
    assert.equal(html.match(/<time>/g).length, profile.jobs.flatMap(({ roles }) => roles).length + profile.schools.length)
  }
})

test('nothing private ends up in the pages', () => {
  const others = [profilePaths, summaryPaths, noticePaths].flatMap(Object.values).map(path => read(`${path}index.html`))
  for (const html of [...Object.values(pages), lost, ...others]) {
    assert.ok(!html.includes(address), 'the address is never in one piece, spam bots look for that')
    assert.doesNotMatch(html, /TELEGRAM|api\.telegram/)
  }
})

test('the line about bubblefolio is on the page about the chat, if it is switched on, and nowhere else', () => {
  for (const lang of langs) {
    assert.equal(read(`${summaryPaths[lang]}index.html`).includes('<p class="credit">'), site.credit)
    for (const html of [pages[lang], read(`${profilePaths[lang]}index.html`)]) assert.ok(!html.includes('class="credit"'))
  }
})

test('files the pages point to exist', () => {
  for (const html of Object.values(pages)) {
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"]+\.\w+)"/g)) assert.ok(existsSync(at(path)), path)
  }
  for (const file of [...langs.map(cardFile), 'images/doodles.svg', ...profile.cv ? [profile.cv.file.slice(1)] : []]) assert.ok(existsSync(at(file)), file)
  for (const { src } of JSON.parse(read('site.webmanifest')).icons) assert.ok(existsSync(at(src)), src)
  assert.ok(read('robots.txt').includes(`Sitemap: ${full(`${base}sitemap.xml`)}`))
})

test('a shared link has a title, a description and a picture', () => {
  for (const group of [paths, profilePaths, summaryPaths, noticePaths]) {
    for (const lang of langs) {
      const html = read(`${group[lang]}index.html`)
      for (const name of ['og:title', 'og:description', 'og:url', 'og:image']) assert.match(html, new RegExp(`<meta property="${name}" content="[^"]+"`), `${group[lang]} ${name}`)
      assert.ok(html.includes(`content="${full(base + cardFile(lang))}"`))
    }
  }
  for (const lang of langs) {
    const picture = readFileSync(at(cardFile(lang)))
    assert.deepEqual([picture.readUInt32BE(16), picture.readUInt32BE(20)], [1200, 630])
    assert.ok(picture.length < 600_000, 'WhatsApp leaves out larger ones')
  }
})

test('the not-found page is not indexed, the others are in the sitemap', () => {
  assert.match(lost, new RegExp(`<html lang="${langs[0]}" data-lost="[^"]+">[\\s\\S]*<meta name="robots" content="noindex" />`))
  for (const path of [paths, profilePaths, summaryPaths, noticePaths].flatMap(Object.values)) assert.ok(read('sitemap.xml').includes(`<loc>${full(path)}</loc>`))
})
