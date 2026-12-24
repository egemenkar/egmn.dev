import assert from 'node:assert/strict'
import { test } from 'node:test'
import { topics } from '../content/chat.ts'
import { later } from '../content/languages-later.ts'
import { ways as own } from '../content/questions.ts'
import { langs, ui } from '../src/config.ts'
import { find as findAmong, small } from '../src/questions.ts'

const all = [...topics, { id: 'write', ask: ui.leave }]
const known = new Set([...all, ...small].map(({ id }) => id))
const find = text => findAmong(text, all)
/** Examples in the languages of this site, about topics it has. */
const examples = list => list.filter(([lang, , ...ids]) => langs.includes(lang) && ids.every(id => known.has(id)))

test('every ready question is recognised when someone types it', () => {
  for (const { id, ask } of [...all, ...small]) {
    for (const text of Object.values(ask ?? {})) {
      assert.deepEqual(find(text), [id], text)
      assert.deepEqual(find(text.toLowerCase().replace(/[?’]/g, '')), [id], text)
    }
  }
})

test('every way of asking leads where its list says', () => {
  const seen = new Map()
  for (const [id, ways] of [own, ...langs.map(lang => later[lang].ways)].flatMap(Object.entries)) {
    if (!known.has(id)) continue
    for (const way of ways.split(',').map(text => text.trim())) {
      assert.ok(way, `an empty entry for ${id}`)
      assert.equal(seen.get(way) ?? id, id, `${way} is listed twice`)
      seen.set(way, id)
      assert.deepEqual(find(way), [id], way)
    }
  }
})

test('typing errors, capitals and small talk around a question do not matter', () => {
  for (const [, text, ...ids] of examples([
    ['en', 'WHO ARE YOU', 'about'], ['en', 'whats your job', 'work'], ['en', 'What’s your job?', 'work'], ['en', 'gihtub', 'links'],
    ['en', 'Hi! Who are you and what do you do?', 'about', 'work'], ['en', 'Hello', 'hello'], ['en', 'how are you', 'hello'], ['en', 'Thanks!', 'thanks'], ['en', 'are you an AI?', 'bot'],
    ['tr', 'Ne isş yapıyorsun', 'work'], ['tr', 'KİMSİN', 'about'], ['tr', 'Kimsni?', 'about'], ['tr', 'Merhaba', 'hello'], ['tr', 'Merhaba, nasılsın?', 'hello'],
    ['tr', 'Kimsin? Ne iş yapıyorsun?', 'about', 'work'], ['tr', 'kimsin ve ne iş yapıyorsun', 'about', 'work'],
    ['tr', 'Teşekkürler!', 'thanks'], ['tr', 'Bot musun :)', 'bot'], ['tr', 'yapay zekâ mısın', 'bot'],
  ])) assert.deepEqual(find(text), ids, text)
})

test('what is not a ready question is left alone, so it can be a message', () => {
  for (const [, text] of examples([
    ...['asdf', '👋', '?', 'test 1', 'Hi, I have a job offer for you', 'Can we talk about a project?', 'are you available for hire', 'write me a poem', 'what is the capital of France', 'I like your site'].map(text => ['en', text]),
    ...['mesaj 2', 'Bir projem var, konuşabilir miyiz?', 'Merhaba, bir iş teklifim var', 'Merhaba, ben Ayşe. Ne iş yapıyorsun?', 'Siten çok güzel olmuş', 'Yarın müsait misin', 'iş arıyor musun', 'bana şiir yaz', 'hava nasıl'].map(text => ['tr', text]),
  ])) assert.equal(find(text), undefined, text)
})
