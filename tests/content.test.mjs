// Rules for every site, whatever is in content/. Rules of your own fit into a content/*.test.mjs, which runs along.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import * as chat from '../content/chat.ts'
import { later } from '../content/languages-later.ts'
import { languages } from '../content/languages.ts'
import { photo } from '../content/photo.ts'
import { privacy, summary } from '../content/privacy.ts'
import { profile } from '../content/profile.ts'
import { small, ways } from '../content/questions.ts'
import { search, site } from '../content/site.ts'
import { langs } from '../src/config.ts'
import { texts } from './texts.mjs'

const all = texts({ chat, site, search, profile, small, privacy, summary })

test('every text exists in every language', () => {
  assert.deepEqual(Object.keys(later), langs)
  for (const [path, text] of all) {
    for (const lang of langs) assert.ok(typeof text[lang] === 'string' ? text[lang].trim() : text[lang], `${path} is missing in ${lang}`)
    assert.deepEqual(Object.keys(text).filter(lang => !langs.includes(lang)), [], `${path} has a language the site does not have`)
  }
})

test('the texts of the interface keep what the page fills in', () => {
  for (const lang of langs) {
    const { ui } = languages[lang]
    for (const key of ['listeningTo', 'done', 'changed']) assert.match(ui[key], /\{email\}/, `${lang}: ${key}`)
    assert.match(ui.listeningTo, /\[[^\]]+\]\(#email\)/, lang)
    for (const text of [ui.consent, later[lang].pages.made]) assert.match(text, /\[.+\]/, lang)
    assert.match(later[lang].busy, /\{min\}/, lang)
    assert.ok(later[lang].sorry.includes(ui.leave), `${lang}: the apology names the button`)
    assert.match(later[lang].sorry, / \/ /, `${lang}: the apology names the key that lists the questions`)
    assert.doesNotMatch(ui.note, /encrypt|şifre|verschlüssel|chiffr|cifrad/i, 'the chat is not encrypted')
  }
})

test('answers are short enough for a chat', () => {
  for (const { id, answer } of chat.topics) {
    assert.ok(answer.length <= 3, `${id} has ${answer.length} bubbles`)
    for (const [path, text] of texts(answer, id)) {
      for (const words of Object.values(text)) {
        const { length } = words.replace(/\]\([^)]*\)/g, '')
        assert.ok(length <= 260, `${path}: ${length} letters`)
      }
    }
  }
})

test('steps run forward', () => {
  for (const { steps } of chat.topics.flatMap(({ answer }) => answer).filter(bubble => 'steps' in bubble)) {
    const years = steps.map(({ when }) => parseInt(when, 10))
    assert.deepEqual(years, years.toSorted((a, b) => a - b))
  }
})

test('names are used once, and every way of asking belongs to one', () => {
  const ids = [...chat.topics, ...small].map(({ id }) => id)
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(!ids.includes('write'), 'write is the name of the button that leaves a message')
  const known = [...ids, 'write', ...Object.keys(later[langs[0]].small)]
  assert.deepEqual(Object.keys(ways).filter(id => !known.includes(id)), [])
})

test('the site has a proper address, picture and description', () => {
  assert.match(site.url, /^https:\/\/[^\s?#]+[^/\s?#]$/)
  if (photo.file) assert.ok(existsSync(new URL(`../content/${photo.file}`, import.meta.url)), photo.file)
  for (const { href } of site.links) assert.match(href, /^https:\/\//)
  assert.doesNotMatch(site.email.user + site.email.host, /@|\s/)
  for (const lang of langs) {
    const { length } = search.description[lang]
    assert.ok(length >= 70 && length <= 200, `${lang}: ${length} letters`)
  }
})

test('visits are only counted when the notice says so and the rules allow it', () => {
  const rules = readFileSync('vercel.json', 'utf8').includes('simpleanalytics')
  assert.equal(rules, site.analytics, 'the two addresses of Simple Analytics in vercel.json')
  for (const lang of langs) assert.equal(JSON.stringify(privacy[lang]).includes('Simple Analytics'), site.analytics, lang)
})

test('no secret is in a file that belongs to the site', () => {
  for (const folder of ['content', 'src', 'api', 'scripts', 'public']) {
    for (const name of readdirSync(folder, { recursive: true }).filter(file => /\.(?:ts|mjs|js|json|html|css|svg)$/.test(file))) {
      assert.doesNotMatch(readFileSync(`${folder}/${name}`, 'utf8'), /\b\d{8,10}:[\w-]{35}\b/, `${folder}/${name} contains a bot token`)
    }
  }
})
