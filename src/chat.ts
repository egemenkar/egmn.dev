import { hello, intro, topics } from '../content/chat.ts'
import { site } from '../content/site.ts'
import { chatKey, langs, paths, profilePaths, ui } from './config.ts'
import { agreement, bubble, escape, note as noteText, status as job, typingBubble } from './render.ts'
import type { Bubble, Lang, Text, Topic } from './types.ts'
import './styles.css'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const root = document.documentElement
const thread = $('thread')
const scroller = thread.parentElement!
const choices = $('choices')
const status = $('status')
const me = $<HTMLAnchorElement>('me')
const hint = $('hint')
const agreeing = $('agreement')
const agree = $<HTMLInputElement>('agree')
const composer = $<HTMLFormElement>('composer')
const message = $<HTMLTextAreaElement>('message')
const address = $<HTMLInputElement>('address')
const website = $<HTMLInputElement>('website')
const sendButton = composer.querySelector('button')!
const switches = [...document.querySelectorAll<HTMLAnchorElement>('.top nav a')]

// ---------------------------------------------------------------- language

let lang = root.lang as Lang
const remember = (choice: Lang) => {
  try {
    localStorage.setItem('lang', choice)
  }
  catch { /* private mode */ }
}
function preferred(): Lang | undefined {
  let wanted = navigator.language
  try {
    wanted = localStorage.getItem('lang') ?? wanted
  }
  catch { /* private mode */ }
  return langs.find(l => wanted.startsWith(l))
}

function translate(next: Lang) {
  lang = next
  root.lang = next
  if (!('lost' in root.dataset)) history.replaceState(null, '', paths[next])
  for (const link of switches) {
    link.toggleAttribute('aria-current', link.lang === next)
    link.parentElement!.ariaLabel = ui.language[next]
  }
  switches.find(link => link.lang === next)?.setAttribute('aria-current', 'page')
  thread.ariaLabel = ui.thread[next]
  choices.ariaLabel = ui.choices[next]
  setMode(mode)
  address.ariaLabel = ui.address[next]
  address.placeholder = ui.addressExample[next]
  sendButton.ariaLabel = ui.send[next]
  $('consent').innerHTML = agreement(next)
  me.href = profilePaths[next]
  me.title = ui.profile[next]
  showStatus()
  showHint()
}

// ---------------------------------------------------------------- thread

type State = 'sending' | 'delivered' | 'failed'
interface Item {
  mine: boolean
  /** What a visitor typed is a string; everything else comes in every language. */
  content: Bubble | string
  /** A message that really is sent. */
  letter?: true
  state?: State
  element?: HTMLElement
  receipt?: HTMLElement
}
const items: Item[] = []
let upcoming: Bubble[] = [] // about to be said
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const touch = matchMedia('(pointer: coarse)')
let typing: HTMLElement | null = thread.querySelector('.typing')
let question: HTMLElement | undefined // the visitor's latest message; stays in view while the answer grows
let hurried = false
let gliding: Animation | undefined

const showStatus = () => {
  if (typing) status.textContent = ui.typing[lang]
  else status.innerHTML = job(lang)
}

/** Changes the thread and lets everything that was already there glide to its new place. */
function change(update: () => void, showEnd = false) {
  const anchor = [...thread.children].findLast(child => child !== typing)
  const before = anchor?.getBoundingClientRect().top ?? 0
  gliding?.cancel()
  const follow = scroller.clientHeight + scroller.scrollTop > scroller.scrollHeight - 160
  update()
  if (follow) {
    const end = scroller.scrollHeight - scroller.clientHeight
    const top = question ? question.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - 14 : end
    // The choices matter more than the question above them, as long as the answer stays readable.
    const target = showEnd && end - top < 140 ? end : top
    scroller.scrollTop = Math.min(end, target)
  }
  if (!anchor?.isConnected || calm.matches) return
  const moved = before - anchor.getBoundingClientRect().top
  if (Math.abs(moved) > 1) {
    gliding = thread.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 280, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' })
  }
}

const html = ({ content }: Item) => (typeof content === 'string' ? `<p>${escape(content)}</p>` : bubble(content, lang))

function build(item: Item) {
  const element = document.createElement('div')
  element.className = item.mine ? 'bubble mine' : 'bubble'
  element.innerHTML = html(item)
  item.element = element
  if (item.state) buildReceipt(item)
  return element
}

function buildReceipt(item: Item) {
  const receipt = document.createElement('p')
  receipt.className = item.state === 'failed' ? 'receipt failed' : 'receipt'
  receipt.textContent = ui[item.state === 'failed' ? 'notDelivered' : item.state!][lang]
  if (item.state === 'failed') {
    const again = document.createElement('button')
    again.type = 'button'
    again.textContent = ui.retry[lang]
    again.addEventListener('click', () => enqueue(() => deliver(item, thanks())))
    const byEmail = document.createElement('a')
    // atob('QA==') is the @. Written out, the build would join the address into plain text for spam bots.
    byEmail.href = `mailto:${site.email.user}${atob('QA==')}${site.email.host}?subject=${location.host}&body=${encodeURIComponent(item.content as string)}`
    byEmail.textContent = ui.byEmail[lang]
    receipt.append(again, byEmail)
  }
  item.receipt?.replaceWith(receipt)
  item.receipt = receipt
}

/** Marks the last bubble of each run. */
function corners() {
  items.forEach(({ element, mine }, i) => element?.classList.toggle('last', items[i + 1]?.mine !== mine))
}

function add(item: Item, from?: DOMRect) {
  items.push(item)
  const element = build(item)
  change(() => {
    typing?.remove()
    typing = null
    thread.append(element, ...(item.receipt ? [item.receipt] : []))
    corners()
    if (item.mine) question = element
  })
  showStatus()
  if (calm.matches) return
  if (from) {
    // The choice itself becomes the message.
    const to = element.getBoundingClientRect()
    element.animate([
      { transform: `translate(${from.right - to.right}px, ${from.top - to.top}px)`, backgroundColor: '#0a0e14', color: '#e8edf2' },
      { transform: 'none' },
    ], { duration: 300, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' })
  }
  else {
    element.style.transformOrigin = item.mine ? '100% 100%' : '0 100%'
    element.animate([{ opacity: 0, transform: 'scale(0.92)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' })
  }
}

function setState(item: Item, state: State) {
  item.state = state
  if (item.receipt) buildReceipt(item)
  else {
    buildReceipt(item)
    change(() => item.element!.after(item.receipt!))
  }
}

const pause = (ms: number) => new Promise<void>((resolve) => {
  const until = performance.now() + ms
  const check = () => (hurried || calm.matches || performance.now() >= until ? resolve() : setTimeout(check, 30))
  check()
})

/** How long a bubble takes to write: enough to notice, never enough to wait for. */
const effort = (content: Bubble) => {
  const length = lang in content ? (content as Text)[lang].length : 90
  return Math.min(820, 320 + length * 4)
}

function startTyping() {
  if (typing || calm.matches) return
  change(() => {
    thread.insertAdjacentHTML('beforeend', typingBubble)
    typing = thread.lastElementChild as HTMLElement
  })
  showStatus()
}

async function say(...bubbles: Bubble[]) {
  upcoming = bubbles
  for (const content of bubbles) {
    if (!hurried) {
      if (!typing) await pause(160)
      startTyping()
      await pause(effort(content))
    }
    upcoming = upcoming.slice(1)
    add({ mine: false, content })
  }
}

// ---------------------------------------------------------------- turns

// One thing happens at a time. A visitor who does not want to wait gets the rest at once.
let last = Promise.resolve()
let waiting = 0
function enqueue(turn: () => Promise<void> | void) {
  if (waiting++) hurried = true
  last = last.then(async () => {
    showChoices(false)
    if (waiting === 1) hurried = false
    try {
      await turn()
    }
    finally {
      if (--waiting === 0) {
        hurried = false
        showChoices(true)
      }
    }
  })
}

const asked = new Set<string>()
let writing = false // about to write: the questions step aside
const OFFERED = 4

/** What a typed text is taken for: a question, a message, or after a message either of them. */
type Mode = 'ask' | 'write' | 'sent'
let mode: Mode = 'ask'
function setMode(next: Mode) {
  mode = next
  message.ariaLabel = message.placeholder = ui[mode === 'ask' ? 'question' : 'message'][lang]
}
function expectMessage() {
  writing = true
  setMode('write')
  message.focus({ preventScroll: true }) // right away: phones open the keyboard only during the tap
}

function showChoices(visible: boolean) {
  const offers: [ask: Text, className: string, pick: (from: DOMRect) => void][] = []
  if (visible && step === 'email') offers.push([ui.cancel, 'choice', cancel])
  else if (visible && !writing) {
    for (const topic of topics.filter(({ id }) => !asked.has(id)).slice(0, OFFERED)) offers.push([topic.ask, 'choice', from => ask(topic, from)])
    offers.push([ui.leave, 'choice write', pickWriting])
  }
  change(() => choices.replaceChildren(...offers.map(([text, className, pick]) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = className
    button.textContent = text[lang]
    button.addEventListener('click', (event) => {
      byKeyboard = event.detail === 0
      pick(button.getBoundingClientRect())
    })
    return button
  })), visible)
  if (!visible || calm.matches) return
  ;[...choices.children].forEach((choice, i) =>
    choice.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, delay: i * 35, fill: 'backwards', easing: 'ease-out' }))
}

/** Closes a phone's keyboard, so there is room for the answer and the choices under it. */
function makeRoom() {
  if (touch.matches && !message.value) message.blur()
}

let byKeyboard = false
function ask(topic: Topic, from?: DOMRect) {
  asked.add(topic.id)
  drop() // so it was not a message
  writing = false
  setMode('ask')
  makeRoom()
  enqueue(async () => {
    add({ mine: true, content: topic.ask }, from)
    await say(...topic.answer)
  })
  // A keyboard user goes on from the next set of choices, unless they have started to write.
  if (byKeyboard) {
    last = last.then(() => {
      if (document.activeElement === document.body) (choices.firstElementChild as HTMLElement | null)?.focus({ preventScroll: true })
    })
  }
}

/** They want to leave a message: the one they have just written, or else the next one. Returns what comes of it. */
function beginWriting(): () => Promise<void> {
  if (!pending.length) {
    expectMessage()
    return () => say(replyTo ? fill(ui.listeningTo) : ui.listening)
  }
  setMode('sent')
  if (replyTo) return sendPending()
  setStep('email')
  address.focus({ preventScroll: true })
  return () => say(ui.askAddress)
}
function pickWriting(from?: DOMRect) {
  const goOn = beginWriting()
  enqueue(() => {
    add({ mine: true, content: ui.leave }, from)
    return goOn()
  })
}

// ---------------------------------------------------------------- writing to me

let step: 'message' | 'email' = 'message'
let pending: Item[] = [] // written, but there is no address to answer to yet
let replyTo = ''
let consentedAt = 0
let problem: Text | undefined // what keeps the address from being sent

function showHint() {
  hint.textContent = problem?.[lang] ?? ''
  address.setAttribute('aria-invalid', String(problem === ui.invalid))
}

function setStep(next: typeof step, stay = true) {
  const focused = stay && composer.contains(document.activeElement)
  step = next
  problem = undefined
  message.hidden = next === 'email'
  agreeing.hidden = next === 'message'
  address.hidden = next === 'message'
  if (focused) (next === 'email' ? address : message).focus({ preventScroll: true })
  change(showHint)
  allowSending()
}

function clearProblem() {
  if (!problem) return
  problem = undefined
  change(showHint)
}

const allowSending = () => {
  sendButton.disabled = /^\/?$/.test((step === 'email' ? address : message).value.trim())
}

composer.addEventListener('submit', (event) => {
  event.preventDefault()
  if (sendButton.disabled) return
  if (step === 'email') return submitAddress()
  const text = message.value.trim()
  message.value = ''
  const meant = mode === 'write'
  if (meant) setMode('sent')
  writing = false
  allowSending()
  const item: Item = { mine: true, content: text, letter: true }
  enqueue(async () => {
    add(item)
    const known = meant || step === 'email' ? undefined : await questions()
    const found = known?.find(text, [...topics, { id: 'write', ask: ui.leave }])
    if (found) {
      item.letter = undefined
      return found[0] === 'write' ? beginWriting()() : answer(found, known!.small)
    }
    if (known && mode === 'ask') {
      drop()
      pending.push(item) // in case it is a message after all
      makeRoom()
      return say(known.sorry)
    }
    setMode('sent')
    if (replyTo) return deliver(item, ui.again)
    pending.push(item)
    if (step === 'email') return
    setStep('email')
    await say(ui.askAddress)
  })
})

// What recognises typed questions is loaded when someone starts to write. By its address, which the build replaces:
// for a plain import Vite adds a loader of over 1 KB to the page. If it does not arrive, every text is a message.
const file = '/src/questions.ts'
const questions = () => (import(/* @vite-ignore */ file) as Promise<typeof import('./questions.ts')>).catch(() => undefined)

/** What / offers: all questions, the small ones in questions.ts too, and leaving a message. */
const entries = (small: Topic[]) => [
  ...[...topics, ...small].map(topic => ({ text: topic.ask[lang], pick: () => ask(topic) })),
  { text: ui.leave[lang], pick: () => pickWriting() },
]

function answer(found: string[], small: Topic[]) {
  drop()
  if (topics.some(({ id }) => found.includes(id))) {
    setMode('ask')
    makeRoom()
  }
  return say(...found.flatMap((to) => {
    asked.add(to)
    return [...topics, ...small].find(({ id }) => id === to)!.answer
  }))
}

/** What was written is not going to be sent. */
function drop() {
  const dropped = pending
  for (const item of dropped) item.letter = undefined
  pending = []
  return dropped
}

/** Takes what is waiting right away, and sends it when its turn comes. */
function sendPending() {
  const written = pending
  pending = []
  return async () => {
    for (const item of written) {
      if (replyTo) await deliver(item, item === written.at(-1) ? thanks() : undefined)
      else pending.push(item) // the address turned out not to work
    }
  }
}

function submitAddress() {
  const value = address.value.trim()
  const valid = address.validity.valid && /^\S+@\S+\.\S{2,}$/.test(value)
  problem = !valid ? ui.invalid : !agree.checked ? ui.consentMissing : undefined
  if (problem) {
    change(showHint)
    if (!valid) address.focus({ preventScroll: true })
    return
  }
  const changing = !!replyTo
  replyTo = value
  consentedAt ||= Date.now()
  address.value = ''
  // Done writing: on a phone the keyboard goes away, elsewhere the cursor waits for more.
  // After a change of address the message is still to come.
  const stay = changing || !touch.matches
  if (!stay) address.blur()
  setStep('message', stay)
  if (changing) expectMessage()
  const send = sendPending()
  enqueue(() => {
    add({ mine: true, content: value })
    return changing ? say(fill(ui.changed)) : send()
  })
}

function cancel() {
  const dropped = drop()
  address.value = ''
  setStep('message')
  if (replyTo) { // was only changing the address
    expectMessage()
    return enqueue(() => say(fill(ui.changed)))
  }
  // Hand the text back, so it can be changed or copied. Sent again, it is still a message.
  setMode('write')
  message.value = [...dropped.map(({ content }) => content), message.value].filter(Boolean).join('\n')
  allowSending()
  enqueue(() => say(ui.cancelled))
}

/** The address is known, but it is not the right one (any more). */
function changeAddress() {
  if (replyTo && step === 'message') {
    writing = false
    setStep('email')
    address.value = replyTo
    allowSending()
    if (!waiting) showChoices(true)
  }
  const field = step === 'email' ? address : message
  field.focus({ preventScroll: true })
  field.select()
}
const changer = (event: Event) => (event.target as Element).closest('.change')
thread.addEventListener('click', event => changer(event) && changeAddress())
// The keyboard stays open on the way from one field to the other.
thread.addEventListener('mousedown', event => changer(event) && event.preventDefault())

/** Puts the address (or a number) in the place of {email} or {min}. */
const fill = (text: Text, value: unknown = replyTo) => Object.fromEntries(Object.entries(text).map(([l, words]) => [l, words.replace(/{\w+}/, () => `${value}`)])) as Text
const thanks = () => fill(ui.done)

// The function hands out a ticket when someone starts to write, and takes messages only with one that is
// a few seconds old. People never notice; scripts that fire straight at the address do.
let ticket: Promise<{ value: string, ready: number }> | undefined
const TICKET_AGE = 3200
const fetchTicket = () => (ticket ??= fetch('/api/message', { signal: AbortSignal.timeout(8000) })
  .then(async response => ({ value: String((await response.json()).ticket), ready: performance.now() + TICKET_AGE }))
  .catch((error) => {
    ticket = undefined
    throw error
  }))
composer.addEventListener('focusin', () => {
  questions().then(later => later?.menu(message, entries))
  fetchTicket().catch(() => { /* tried again when sending */ })
})

async function post(text: string): Promise<{ code: number, error?: string, minutes?: number }> {
  try {
    const { value, ready } = await fetchTicket()
    await new Promise(resolve => setTimeout(resolve, ready - performance.now()))
    const response = await fetch('/api/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text, email: replyTo, consent: site.noticeVersion, consentedAt, lang, ticket: value, website: website.value }),
      signal: AbortSignal.timeout(12_000),
    })
    return { ...await response.json(), code: response.status }
  }
  catch {
    return { code: 0 } // offline or timed out
  }
}

/** Back to the address step, with the message kept. */
function askAddress(item: Item, why: Text) {
  item.receipt?.remove()
  item.receipt = item.state = undefined
  pending.push(item)
  setStep('email')
  return say(why)
}

async function deliver(item: Item, reply?: Text) {
  if (!replyTo) return askAddress(item, ui.askAddress) // trying again after the notice has changed
  setState(item, 'sending')
  const text = item.content as string
  let { code, error, minutes } = await post(text)
  if (error === 'ticket') { // the page was open for a long time
    ticket = undefined
    ;({ code, error, minutes } = await post(text))
  }
  if (code === 200) {
    setState(item, 'delivered')
    if (reply) await say(reply)
  }
  else if (error === 'email') {
    // No mail server behind it, most likely a typo.
    address.value = replyTo
    replyTo = ''
    await askAddress(item, (await questions())?.unreachable ?? ui.invalid)
  }
  else {
    setState(item, 'failed')
    const later = minutes ? await questions() : undefined
    await say(later ? fill(later.busy, minutes) : ui.failed)
  }
}

message.addEventListener('input', allowSending)
// Changed their mind: the questions come back.
message.addEventListener('blur', () => {
  if (!writing || message.value.trim()) return
  writing = false
  setMode('sent') // a question they type now is a question
  if (!waiting) showChoices(true)
})
address.addEventListener('input', () => {
  clearProblem()
  allowSending()
})
agree.addEventListener('change', clearProblem)
// Ticking the box leaves the keyboard as it is.
agreeing.addEventListener('mousedown', event => event.preventDefault())
message.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
  event.preventDefault()
  composer.requestSubmit()
})
// A tap on the conversation skips the wait.
thread.addEventListener('pointerdown', () => {
  if (waiting) hurried = true
})

// ---------------------------------------------------------------- on-screen keyboard

// iOS lays the keyboard over the page instead of making the page smaller, so the page does that itself.
const view = window.visualViewport
const fields: Element[] = [message, address]
// Safari on the iPhone puts a bar with arrows and a tick on top of the keyboard, and now and then leaves it out
// of the measurement. Upright, the keyboard alone covers some 170 to 245 px of the page, together with the bar
// some 270 to 345. (Measured on iOS 27; before 26 the bar was part of the keyboard.)
const hasBar = Number(/iPhone.+Version\/(\d+).+Safari/.exec(navigator.userAgent)?.[1]) >= 26
const BAR = 62
function fit() {
  if (!view || view.scale > 1.01) return // zoomed in, not a keyboard
  const page = root.clientHeight // not innerHeight: on iOS that shrinks too
  const covered = page - view.height
  const open = covered > 100 && fields.includes(document.activeElement!)
  const barMissing = hasBar && page > 500 && covered < 258
  root.style.setProperty('--height', open ? `${view.height - (barMissing ? BAR : 0)}px` : '')
  root.style.setProperty('--shift', open ? `${view.offsetTop}px` : '')
}
view?.addEventListener('resize', fit)
view?.addEventListener('scroll', fit)
composer.addEventListener('focusout', () => requestAnimationFrame(fit))
composer.addEventListener('focusin', () => setTimeout(fit, 700)) // in case the last change came without an event

// Tapping a field makes iOS push the whole page up, header and all. Focusing it ourselves does not.
for (const field of [message, address]) {
  field.addEventListener('mousedown', (event) => {
    if (document.activeElement === field || !touch.matches) return
    event.preventDefault()
    field.focus({ preventScroll: true })
  })
}

// Less room for the conversation: keep its end in sight.
let room = scroller.clientHeight
new ResizeObserver(() => {
  if (scroller.scrollTop + room > scroller.scrollHeight - 160) scroller.scrollTop = scroller.scrollHeight
  room = scroller.clientHeight
}).observe(scroller)

// ---------------------------------------------------------------- memory

// The conversation is kept in the visitor's own browser: until the tab closes, and once they have agreed to
// the privacy notice for 30 days, so they find it again on the next visit. Described in privacy.ts.
const KEEP = 30 * 24 * 60 * 60_000
type Saved = Record<'time' | 'opened' | 'consentedAt', number> & Record<'version' | 'replyTo' | 'message' | 'address', string>
  & { mode: Mode, items: Pick<Item, 'mine' | 'content' | 'letter' | 'state'>[], asked: string[], agreed: boolean }

let stored = false
function forget() {
  localStorage.removeItem(chatKey)
  sessionStorage.removeItem(chatKey)
}

function save() {
  if ('lost' in root.dataset || (!items.some(({ mine }) => mine) && !message.value.trim())) return
  const saved: Saved = {
    version: site.noticeVersion,
    time: Date.now(),
    opened: opened.getTime(),
    items: [
      ...items.map(({ mine, content, letter, state }) => ({ mine, content, letter, state })),
      ...upcoming.map(content => ({ mine: false, content })), // left while an answer was being written
    ],
    asked: [...asked],
    mode,
    replyTo,
    consentedAt,
    agreed: agree.checked,
    message: message.value,
    address: address.value,
  }
  try {
    forget()
    ;(consentedAt ? localStorage : sessionStorage).setItem(chatKey, JSON.stringify(saved))
    stored = true
  }
  catch { /* private mode, or no room */ }
}
// The second one is for phones, which may end a page in the background without a word.
addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save()
})

/** Puts a kept conversation back. Says whether there was one. */
function restore() {
  if ('lost' in root.dataset) return false
  try {
    const saved: Saved | null = JSON.parse(sessionStorage.getItem(chatKey) ?? localStorage.getItem(chatKey) ?? 'null')
    if (!saved) return false
    if (Date.now() - saved.time > KEEP) {
      forget()
      return false
    }
    const kept = saved.items.map((item): Item => ({ ...item, state: item.state === 'sending' ? 'failed' : item.state }))
    const bubbles = kept.flatMap(item => [build(item), ...(item.receipt ? [item.receipt] : [])])
    typing?.remove()
    typing = null
    thread.append(...bubbles)
    items.push(...kept)
    corners()
    opened = new Date(saved.opened)
    for (const id of saved.asked) asked.add(id)
    setMode(saved.mode ?? 'ask')
    if (saved.version === site.noticeVersion) { // agreed to an older notice: ask again
      ({ replyTo, consentedAt } = saved)
      agree.checked = saved.agreed
    }
    message.value = saved.message
    address.value = saved.address
    pending = items.filter(({ letter, state }) => letter && !state)
    if (pending.length && mode !== 'ask') {
      address.value ||= replyTo
      replyTo = ''
      setStep('email')
    }
    allowSending()
    question = items.findLast(({ mine }) => mine)?.element
    return true
  }
  catch { // not readable: start over
    items.length = 0
    return false
  }
}

// Cleared on the profile, and then the browser's back button brought this page back as it was: start over.
addEventListener('pageshow', (event) => {
  if (!event.persisted || !stored || sessionStorage.getItem(chatKey) || localStorage.getItem(chatKey)) return
  items.length = 0
  composer.reset()
  location.reload()
})

// ---------------------------------------------------------------- start

for (const link of switches) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const next = langs.find(l => l === link.lang)!
    remember(next)
    translate(next)
    for (const item of items) item.element!.innerHTML = html(item)
    for (const item of items) if (item.state) buildReceipt(item)
    showDay()
    if (!waiting) showChoices(true)
  })
}

const day = document.createElement('p')
day.className = 'day'
const note = document.createElement('p')
note.className = 'note'
let opened = new Date()
function showDay() {
  const date = opened.toDateString() === new Date().toDateString() ? ui.today[lang] : opened.toLocaleDateString(lang, { day: 'numeric', month: 'long' })
  note.innerHTML = noteText(lang)
  day.textContent = `${date} ${opened.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })}`
}

const landedHere = !document.referrer.startsWith(location.origin)
translate(lang === langs[0] && landedHere ? preferred() ?? lang : lang)
const returning = restore()
showDay()
thread.prepend(day, note)
showStatus()
if (returning) {
  showChoices(true)
  scroller.scrollTop = scroller.scrollHeight
}
else {
  composer.reset() // a browser may have kept what was typed before the chat was cleared
  enqueue(() => say(hello, ...(root.dataset.lost ? [JSON.parse(root.dataset.lost)] : []), ...intro))
}

// Only on the real domain, so local previews are not counted as visits.
if (site.analytics && site.url.includes(location.host)) {
  const analytics = document.createElement('script')
  analytics.src = 'https://scripts.simpleanalyticscdn.com/latest.js'
  document.body.append(analytics)
}
