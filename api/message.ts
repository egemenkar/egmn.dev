// /api/message: passes a visitor's message on to Telegram. Runs as a Vercel Function.
// GET hands out a ticket, POST takes the message together with that ticket.
// Nothing is stored or logged here. What it does with personal data is described in content/privacy.ts: change both together.
// Imports nothing from the site, so it works on its own.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { promises as dns } from 'node:dns'

/** How the lines under each message are written. They are for the owner of the site, not for visitors. */
const NOTE = { language: 'tr', timeZone: 'Europe/Istanbul', consent: 'Onay verildi', notice: 'aydınlatma metni' }

const MAX = { body: 12_000, message: 2000, email: 254 }
// Leaves out what mail apps take for a second address or a command, and characters nobody can see.
const EMAIL = /^[^\s@<>()[\]\\,;:?"\p{C}]+@((?:[\p{L}\p{M}\p{N}-]+\.)+[\p{L}\p{M}\p{N}-]{2,})$/u
// Control characters, and the ones that make text run backwards. Emoji and line breaks are left alone.
const INVISIBLE = /[^\P{Cc}\n\t]|[\u202A-\u202E\u2066-\u2069]/gu

// ---------------------------------------------------------------- where messages go

// Telegram, with TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (see .env.example). For another service, change these two and
// the notice in content/privacy.ts, which has to name it.

/** Nothing works without it, and it signs the tickets below. */
const secret = () => (process.env.TELEGRAM_CHAT_ID ? process.env.TELEGRAM_BOT_TOKEN : undefined)

/** Whether the message arrived. Errors may hold the token in their address, so only the kind of error is written down. */
async function passOn(text: string): Promise<boolean> {
  try {
    const { ok, status } = await fetch(`https://api.telegram.org/bot${secret()}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // No parse_mode: whatever a visitor types stays plain text.
      body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8000),
    })
    if (!ok) console.error('message: Telegram answered', status)
    return ok
  }
  catch (error) {
    console.error('message: Telegram not reached', error instanceof Error ? error.name : '')
    return false
  }
}

const answer = (status: number, body: object) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
const refuse = (status: number, error: string) => answer(status, { ok: false, error })

// ---------------------------------------------------------------- tickets

// Signed, so they cannot be made up. Valid from 3 seconds to 3 hours.
const AGE = { from: 3000, to: 3 * 60 * 60_000 }
const sign = (text: string, key: string) => createHmac('sha256', `ticket:${key}`).update(text).digest('base64url')

function isValid(ticket: unknown, key: string) {
  if (typeof ticket !== 'string') return false
  const [time = '', nonce = ''] = ticket.split('.')
  // Compared as a whole: with something added it would count as another ticket below.
  const expected = Buffer.from(`${time}.${nonce}.${sign(`${time}.${nonce}`, key)}`)
  const given = Buffer.from(ticket)
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false
  const age = Date.now() - Number(time)
  return age >= AGE.from && age <= AGE.to
}

export function GET(): Response {
  const key = secret()
  if (!key) return refuse(503, 'not_configured')
  const text = `${Date.now()}.${randomBytes(9).toString('base64url')}`
  return answer(200, { ticket: `${text}.${sign(text, key)}` })
}

// ---------------------------------------------------------------- limits

// Slows down a single sender or ticket: after so many messages within ten minutes, the next one has to wait ten.
// Kept in memory, so it holds per running instance, not across all of them.
const WINDOW = 10 * 60_000
const ALLOWED = 5
const seen = new Map<string, { times: number[], until: number }>()

/** How many minutes the senders still have to wait: 0 lets the message through and counts it. */
function minutesToWait(...senders: string[]) {
  const now = Date.now()
  for (const [sender, { times, until }] of seen) {
    if (now >= until && now - times.at(-1)! >= WINDOW) seen.delete(sender) // addresses are kept no longer than needed
  }
  const entries = senders.map((sender) => {
    const entry = seen.get(sender) ?? { times: [], until: 0 }
    entry.times = entry.times.filter(time => now - time < WINDOW || now < entry.until)
    if (now >= entry.until && entry.times.length >= ALLOWED) entry.until = now + WINDOW
    return [sender, entry] as const
  })
  const until = Math.max(...entries.map(([, entry]) => entry.until))
  if (until > now) return Math.ceil((until - now) / 60_000)
  for (const [sender, entry] of entries) seen.set(sender, { times: [...entry.times, now], until: 0 })
  return 0
}

// Whoever changes addresses gets past that, so there is a limit for everybody together, too. Far more than
// real visitors write; above it the page shows the link for an email instead. Also per running instance.
const ALLOWED_TOGETHER = 30
let passed: number[] = []

function isFlooded() {
  const now = Date.now()
  passed = passed.filter(time => now - time < WINDOW)
  if (passed.length >= ALLOWED_TOGETHER) return true
  passed.push(now)
  return false
}

const within = <T>(ms: number, work: Promise<T>) =>
  Promise.race([work, new Promise<'TIMEOUT'>(resolve => setTimeout(resolve, ms, 'TIMEOUT'))])

/** Whether mail can arrive at a domain. In doubt (failing DNS) the answer is yes. */
async function takesMail(domain: string) {
  const code = (error: NodeJS.ErrnoException) => error.code
  // Asked at the same time: some networks never answer the first question for domains that do not exist.
  const [records, host] = await Promise.all([
    within(2500, dns.resolveMx(domain).catch(code)),
    within(2500, dns.lookup(domain).catch(code)),
  ])
  if (Array.isArray(records)) return records.some(({ exchange }) => exchange !== '' && exchange !== '.')
  // No mail server named: by the rules mail then goes to the domain itself, if it has an address.
  return records !== 'ENOTFOUND' && host !== 'ENOTFOUND'
}

const languageName = (lang: unknown) => (typeof lang === 'string' && /^[a-z]{2,3}$/.test(lang) ? new Intl.DisplayNames(NOTE.language, { type: 'language' }).of(lang) : '')

// ---------------------------------------------------------------- messages

export async function POST(request: Request): Promise<Response> {
  // Only this site's own page may post here.
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return refuse(403, 'origin')

  let input: Record<string, unknown>
  try {
    const body = await request.text()
    if (body.length > MAX.body) return refuse(413, 'too_long')
    input = JSON.parse(body)
    if (typeof input !== 'object' || input === null) throw new TypeError()
  }
  catch {
    return refuse(400, 'body')
  }

  // A field people never see. Should a browser fill it in all the same, the page offers an email instead.
  if (input.website) return refuse(502, 'unreachable')

  const message = typeof input.message === 'string' ? input.message.replace(INVISIBLE, '').trim() : ''
  const email = typeof input.email === 'string' ? input.email.trim() : ''
  if (!message || message.length > MAX.message) return refuse(400, 'message')
  const domain = email.length <= MAX.email && EMAIL.exec(email)?.[1]
  if (!domain) return refuse(400, 'email')
  const { consent, consentedAt } = input
  if (typeof consent !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(consent)) return refuse(400, 'consent')
  if (typeof consentedAt !== 'number' || !(consentedAt > 0)) return refuse(400, 'consent')

  const key = secret()
  if (!key) {
    console.error('message: an environment variable is missing, see .env.example')
    return refuse(503, 'not_configured')
  }

  if (!isValid(input.ticket, key)) return refuse(403, 'ticket')
  const sender = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  const minutes = minutesToWait(sender, String(input.ticket))
  if (minutes) return answer(429, { ok: false, error: 'too_many', minutes })
  if (!await takesMail(domain)) return refuse(400, 'email')
  if (isFlooded()) return refuse(503, 'flooded')

  // The visitor may have agreed on an earlier visit. Clocks that run ahead do not get into the future.
  const time = new Date(Math.min(consentedAt, Date.now())).toLocaleString(NOTE.language, { timeZone: NOTE.timeZone, dateStyle: 'medium', timeStyle: 'short' })
  const arrived = await passOn([
    message,
    '',
    email,
    [new URL(origin).host.replace(/^www\./, ''), languageName(input.lang)].filter(Boolean).join(', '),
    // The record of the consent stays with the message it belongs to.
    `${NOTE.consent}: ${time}, ${NOTE.notice} ${consent}`,
  ].join('\n'))
  return arrived ? answer(200, { ok: true }) : refuse(502, 'unreachable')
}
