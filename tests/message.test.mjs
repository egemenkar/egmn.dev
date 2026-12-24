import assert from 'node:assert/strict'
import { promises as dns } from 'node:dns'
import { beforeEach, mock, test } from 'node:test'
import { GET, POST } from '../api/message.ts'

const START = Date.UTC(2026, 11, 24, 9, 55)
let now
let telegram
let log
let visitor = 0
beforeEach(() => {
  mock.restoreAll()
  now = START
  mock.method(Date, 'now', () => now)
  process.env.TELEGRAM_BOT_TOKEN = 'secret-token'
  process.env.TELEGRAM_CHAT_ID = '42'
  telegram = mock.method(globalThis, 'fetch', async () => Response.json({ ok: true }))
  log = mock.method(console, 'error', () => {})
  mock.method(dns, 'resolveMx', async () => [{ exchange: 'mail.example.com', priority: 1 }])
  mock.method(dns, 'lookup', async () => ({ address: '192.0.2.1', family: 4 }))
})
const calls = () => telegram.mock.callCount()

/** A ticket that is `age` milliseconds old when the message is sent. */
async function ticket(age = 5000) {
  const value = (await GET().json()).ticket
  now += age
  return value
}
const good = { message: 'Hello', email: 'someone@example.com', lang: 'en', consent: '2026-12-24', consentedAt: START }
const send = (body, headers = {}) => POST(new Request('https://www.example.com/api/message', {
  method: 'POST',
  headers: { 'origin': 'https://www.example.com', 'host': 'www.example.com', 'x-real-ip': `10.0.0.${++visitor}`, ...headers },
  body: typeof body === 'string' ? body : JSON.stringify(body),
}))
const post = async (body, headers) => send({ ticket: await ticket(), ...body }, headers)
const outcome = async (response) => [response.status, (await response.json()).error]

test('a message reaches Telegram with the address and the record of the consent', async () => {
  const response = await post({ ...good, message: '  Hi, <b>you</b> *there*  ' })
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { ok: true })
  const [url, options] = telegram.mock.calls[0].arguments
  assert.equal(url, 'https://api.telegram.org/botsecret-token/sendMessage')
  const sent = JSON.parse(options.body)
  assert.equal(sent.chat_id, '42')
  assert.match(sent.text, /^Hi, <b>you<\/b> \*there\*\n\nsomeone@example\.com\nexample\.com, .+\n.+2026.+ 2026-12-24$/)
  assert.ok(!('parse_mode' in sent), 'typed text must stay plain')
})

test('nothing is passed on without consent', async () => {
  for (const consent of [undefined, true, '', 'yes']) assert.deepEqual(await outcome(await post({ ...good, consent })), [400, 'consent'])
  for (const consentedAt of [undefined, 0, -1, null, '2026']) assert.deepEqual(await outcome(await post({ ...good, consentedAt })), [400, 'consent'])
  assert.equal(calls(), 0)
})

test('incomplete or oversized messages are refused', async () => {
  for (const body of [
    { ...good, message: '   ' }, { ...good, message: 'x'.repeat(2001) }, { ...good, message: 5 },
    { ...good, email: '' }, { ...good, email: 'nobody' }, { ...good, email: 'a b@example.com' }, { ...good, email: `${'a'.repeat(250)}@example.com` },
  ]) assert.equal((await post(body)).status, 400, JSON.stringify(body).slice(0, 60))
  for (const body of ['not json', 'null', '[]']) assert.equal((await send(body)).status, 400, body)
  assert.equal((await send('x'.repeat(12_001))).status, 413)
  assert.equal(calls(), 0)
})

test('a message needs a ticket that is neither brand new, stale nor made up', async () => {
  assert.deepEqual(await outcome(await send(good)), [403, 'ticket'])
  for (const age of [0, 2900, 3 * 60 * 60_000 + 1]) assert.deepEqual(await outcome(await send({ ...good, ticket: await ticket(age) })), [403, 'ticket'], `${age} ms`)
  const [time, nonce, signature] = (await ticket()).split('.')
  for (const forged of [`${time - 9000}.${nonce}.${signature}`, `${time}.${nonce}.`, `${time}.${nonce}.${'A'.repeat(signature.length)}`, 5]) {
    assert.deepEqual(await outcome(await send({ ...good, ticket: forged })), [403, 'ticket'])
  }
  assert.equal(calls(), 0)
})

test('one ticket does not serve a whole network of senders', async () => {
  const shared = await ticket()
  const statuses = []
  for (let i = 0; i < 8; i++) statuses.push((await send({ ...good, ticket: shared })).status)
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429, 429, 429])
})

test('addresses no mail can reach are turned down, doubtful ones are not', async () => {
  const fails = code => async () => {
    throw Object.assign(new Error(code), { code })
  }
  const byDomain = new Map()
  mock.method(dns, 'resolveMx', domain => byDomain.get(domain).mx())
  mock.method(dns, 'lookup', domain => byDomain.get(domain).lookup())
  const never = () => new Promise(() => {})
  const found = async () => ({ address: '192.0.2.1', family: 4 })
  const cases = [
    ['no such domain', fails('ENOTFOUND'), fails('ENOTFOUND'), 400],
    ['no such domain, on a network that keeps quiet about it', never, fails('ENOTFOUND'), 400],
    ['domain that says it takes no mail', async () => [{ exchange: '', priority: 0 }], found, 400],
    ['domain with neither mail server nor address', fails('ENODATA'), fails('ENOTFOUND'), 400],
    ['mail server, but no website', async () => [{ exchange: 'mx.example.net', priority: 5 }], fails('ENOTFOUND'), 200],
    ['domain with only an address', fails('ENODATA'), found, 200],
    ['DNS trouble', fails('ESERVFAIL'), fails('EAI_AGAIN'), 200],
    ['no answer at all', never, never, 200],
  ]
  await Promise.all(cases.map(async ([name, mx, lookup, status]) => {
    // Each case has its own domain, so they can wait at the same time.
    byDomain.set(`${name.replace(/\W+/g, '-')}.example`, { mx, lookup })
    const email = `someone@${name.replace(/\W+/g, '-')}.example`
    assert.equal((await post({ ...good, email })).status, status, name)
  }))
})

test('other sites cannot use the form', async () => {
  assert.equal((await post(good, { origin: 'https://elsewhere.example' })).status, 403)
  assert.equal((await post(good, { origin: 'null' })).status, 403)
  assert.equal(calls(), 0)
})

test('scripts that fill the hidden field get nowhere, and nobody is told it was delivered', async () => {
  assert.equal((await post({ ...good, website: 'https://spam.example' })).status, 502)
  assert.equal(calls(), 0)
})

test('a sender who keeps changing addresses and tickets is stopped as well', async () => {
  now = START + 60 * 60_000 // clear of the messages in the other tests
  const statuses = []
  for (let i = 0; i < 40; i++) statuses.push((await post(good)).status)
  assert.deepEqual([statuses.filter(status => status === 200).length, statuses.lastIndexOf(200), statuses.at(-1)], [30, 29, 503])
  now += 10 * 60_000
  assert.equal((await post(good)).status, 200, 'it opens again')
})

test('a ticket with something added is not another ticket', async () => {
  const value = await ticket()
  for (const changed of [`${value}.1`, `${value}.`, `${value} `, `${value}=`]) assert.deepEqual(await outcome(await send({ ...good, ticket: changed })), [403, 'ticket'], changed)
})

test('an address is one address, with nothing hidden in it', async () => {
  for (const email of ['a,b@example.com', 'a@example.com;b', 'mailto:a@example.com', 'a?bcc=b@example.com', 'a@example.com?bcc=x%40y.com', 'a\u202Eb@example.com', 'a\u200Bb@example.com', 'a\0@example.com', 'a@example..com']) {
    assert.deepEqual(await outcome(await post({ ...good, email })), [400, 'email'], JSON.stringify(email))
  }
  now = START + 2 * 60 * 60_000
  for (const email of ['o\'neil+site@mail.example.co.uk', 'ayşe@örnek.com.tr', 'a_b-c.d@x-y.io']) assert.equal((await post({ ...good, email })).status, 200, email)
})

test('a huge address is refused without studying it', async () => {
  const started = process.cpuUsage()
  for (let i = 0; i < 20; i++) assert.equal((await send({ ...good, email: `a@${'.'.repeat(11_000)}@` })).status, 400)
  assert.ok(process.cpuUsage(started).user < 200_000, 'took too long')
})

test('hidden characters are taken out of the message, emoji and line breaks stay', async () => {
  now = START + 3 * 60 * 60_000
  await post({ ...good, message: 'a\u202Eb\0c 👨‍👩‍👧\nsecond line' })
  assert.match(JSON.parse(telegram.mock.calls[0].arguments[1].body).text, /^abc 👨‍👩‍👧\nsecond line\n/u)
})

test('one sender cannot flood the phone, and is let in again later', async () => {
  const sender = { 'x-real-ip': '10.1.1.1' }
  const statuses = []
  for (let i = 0; i < 8; i++) statuses.push((await post(good, sender)).status)
  assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429, 429, 429])
  assert.equal((await post(good)).status, 200, 'others are not affected')
})

test('whoever writes too much is told how long to wait, and is let in after that', async () => {
  const sender = { 'x-real-ip': '10.1.1.2' }
  for (let i = 0; i < 5; i++) assert.equal((await post(good, sender)).status, 200)
  const minutes = async () => (await (await post(good, sender)).json()).minutes
  assert.equal(await minutes(), 10)
  const told = now
  now = told + 4 * 60_000
  assert.equal(await minutes(), 6, 'trying again does not make it longer')
  now = told + 10 * 60_000 - 6000
  assert.equal(await minutes(), 1)
  assert.equal(calls(), 5)
  now = told + 10 * 60_000
  for (let i = 0; i < 5; i++) assert.equal((await post(good, sender)).status, 200)
  assert.equal(await minutes(), 10)
})

test('failures are reported to the page, without the token or the message in the log', async () => {
  delete process.env.TELEGRAM_CHAT_ID
  assert.equal((await post(good)).status, 503)
  process.env.TELEGRAM_CHAT_ID = '42'
  telegram.mock.mockImplementation(async () => Response.json({ ok: false }, { status: 401 }))
  assert.equal((await post(good)).status, 502)
  telegram.mock.mockImplementation(async (url) => {
    throw new Error(`could not reach ${url}`)
  })
  assert.equal((await post(good)).status, 502)
  const written = JSON.stringify(log.mock.calls.map(call => call.arguments))
  assert.equal(log.mock.callCount(), 3)
  assert.doesNotMatch(written, /secret-token|Hello|someone@/)
  delete process.env.TELEGRAM_BOT_TOKEN
  assert.equal(GET().status, 503)
})
