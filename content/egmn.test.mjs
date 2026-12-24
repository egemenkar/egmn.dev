// Rules for this site only. They run with `npm test`.
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { ui } from '../src/config.ts'
import { find as findAmong } from '../src/questions.ts'
import { texts } from '../tests/texts.mjs'
import * as chat from './chat.ts'
import { privacy, summary } from './privacy.ts'
import { profile } from './profile.ts'
import { search, site } from './site.ts'

const find = text => findAmong(text, [...chat.topics, { id: 'write', ask: ui.leave }])
const files = readdirSync('content').filter(name => name.endsWith('.ts')).map(name => readFileSync(`content/${name}`, 'utf8'))
const everything = [...files, ...readdirSync('src/languages').map(name => readFileSync(`src/languages/${name}`, 'utf8'))].join('\n')

test('the copy stays free of filler', () => {
  const banned = /passionate|visionary|disrupt|synergy|cutting-edge|seamless|leverag|world-class|mektedir|maktadır|kritik bir rol|dijital dünya|tutkulu|vizyoner/i
  for (const [path, { en, tr }] of texts({ chat, site, search, profile, ui })) assert.doesNotMatch(`${en} ${tr}`, banned, path)
})

test('what the owner left out stays out', () => {
  // The words themselves are in a file that git ignores, one pattern per line. Without it there is nothing to compare.
  const list = 'content/left-out.txt'
  for (const line of existsSync(list) ? readFileSync(list, 'utf8').split('\n').filter(Boolean) : []) assert.ok(!new RegExp(line, 'i').test(everything), 'a word from the list is in the texts')
  // No answer on purpose.
  for (const text of ['nerelisin', 'where are you from', 'kaç yaşındasın', 'how old are you', 'maaşın ne kadar']) assert.equal(find(text), undefined, text)
})

test('the timeline matches the CV', () => {
  const cv = readFileSync('cv/cv.html', 'utf8')
  for (const fact of ['The Despatch Company', 'RIGHTYON', 'Head of Frontend', 'Senior Frontend Developer']) {
    assert.ok(cv.includes(fact), `${fact} is not in the CV`)
    assert.ok(everything.includes(fact), `${fact} is not on the site`)
  }
})

test('jobs and degrees on the profile match the CV', () => {
  const cv = readFileSync('cv/cv.html', 'utf8').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ')
  const month = when => new Date(`${when}-15`).toLocaleDateString('en', { month: 'short', year: 'numeric' })
  for (const { roles } of profile.jobs) {
    for (const { title, from, to } of roles.filter(role => role.from.includes('-'))) {
      assert.match(cv, new RegExp(`${title} ${month(from)} – ${to ? month(to) : 'Present'}`), `${title} ${from}`)
    }
  }
  for (const { name, year } of profile.schools.filter(({ name }) => name.en.includes('University'))) {
    assert.match(cv, new RegExp(`${name.en} ${typeof year === 'string' ? `\\w+ ${year}` : 'Expected'}`), name.en)
  }
})

test('the legal work is labelled as ongoing', () => {
  const { rows } = chat.topics.find(({ id }) => id === 'projects').answer.find(bubble => 'rows' in bubble)
  assert.match(rows.find(({ label }) => label.en?.includes('Legal')).note.en, /^Ongoing \/ Lab/)
})

test('links are the published ones', () => {
  assert.deepEqual(site.links.map(({ href }) => href), ['https://linkedin.com/in/egemen-kar', 'https://github.com/egemenkar', 'https://x.com/egmndev'])
  const { rows } = chat.topics.find(({ id }) => id === 'projects').answer.find(bubble => 'rows' in bubble)
  assert.deepEqual(rows.map(({ href }) => href?.tr ?? href), [
    'https://yoldayimaskim.space.fast/', 'https://apps.apple.com/app/id6759160894', 'https://apps.apple.com/app/id6747580843', 'https://apps.apple.com/app/id6796708049', 'https://egemenkar.github.io/bubblefolio/', undefined,
  ])
})

test('the box leaves Telegram and the transfer abroad to the notice', () => {
  assert.match(JSON.stringify(privacy.tr), /Telegram üzerinden yurt dışına/)
  assert.match(JSON.stringify(privacy.en), /abroad through Telegram/)
  assert.doesNotMatch(JSON.stringify([summary, ui.consent, ui.note]), /yurt dışı|abroad/)
  assert.doesNotMatch(JSON.stringify([ui.consent, ui.note]), /Telegram/)
})

test('questions about this site are recognised', () => {
  for (const [text, ...ids] of [
    ['merhaba egemen, sen kimsin', 'about'], ['hukuk okuyormusun', 'next'], ['selam egemen!', 'hello'], ['do you know react?', 'tools'], ['Istanbul’da mısın', 'place'],
  ]) assert.deepEqual(find(text), ids, text)
  for (const text of ['Helm hakkında demo alabilir miyim', 'react projemde yardım lazım']) assert.equal(find(text), undefined, text)
})
