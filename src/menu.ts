// The list that opens above the text box when it starts with /: every ready question, narrowed down while typing.
// Part of what is loaded when someone starts to write, see questions.ts.
export interface Entry {
  text: string
  pick: () => void
}

// Here and not in styles.css, so the page does not carry them before they are needed.
// The layer lies over the end of the conversation, right above the text box, and only the list itself can be touched.
// The list ends halfway through a question (one is 2.98rem high), which shows that there is more.
const styles = `
.menu { --size: min(16.75rem, var(--height, 100dvh) - 9rem); position: relative; height: var(--size); margin-top: calc(var(--size) * -1); overflow: hidden; scrollbar-gutter: stable; pointer-events: none; }
.menu .column { position: relative; display: flex; align-items: flex-end; height: 100%; }
#menu { width: 100%; max-height: 100%; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; border: 1px solid var(--line); border-radius: 1.25rem; background: var(--raised); pointer-events: auto; cursor: pointer; }
#menu::-webkit-scrollbar { display: none; }
.menu i { position: absolute; right: calc(var(--gutter) + 0.25rem); width: 3px; border-radius: 3px; background: var(--soft); opacity: 0; transition: opacity 0.25s; }
.menu .moving { opacity: 0.6; }
#menu li { padding: 0.6875rem 1rem; }
#menu li + li { border-top: 1px solid var(--line); }
@supports (width: round(down, 9px, 2px)) { #menu { max-height: calc(round(down, var(--size) - 1.8rem, 2.98rem) + 1.8rem); } }
@media (hover: hover) { #menu [aria-selected="true"] { background: var(--line); } }`

let attached = false

/** `entries` is asked each time, because the language can change. `plain` makes ş and s, Ne and ne the same. */
export function attachMenu(field: HTMLTextAreaElement, entries: () => Entry[], plain: (text: string) => string) {
  if (attached) return
  attached = true
  document.head.append(Object.assign(document.createElement('style'), { textContent: styles }))

  const layer = document.createElement('div')
  layer.className = 'menu'
  layer.hidden = true
  layer.innerHTML = '<div class="column"><ul id="menu" role="listbox"></ul><i></i></div>'
  field.closest('.dock')!.before(layer)
  const list = layer.querySelector('ul')!
  // In place of the browser's scrollbar: a thin line that only shows while the list moves.
  const thumb = layer.querySelector('i')!
  const INSET = 10 // clear of the round corners
  let still: number | undefined
  list.addEventListener('scroll', () => {
    const { clientHeight, scrollHeight, scrollTop, offsetTop } = list
    const hidden = scrollHeight - clientHeight
    // Back to the top because the list has changed is not scrolling.
    if (hidden <= 0 || (scrollTop <= 0 && !thumb.className)) return
    const track = clientHeight - 2 * INSET
    const height = track * clientHeight / scrollHeight
    const done = Math.min(1, Math.max(0, scrollTop / hidden)) // iOS lets it go a little too far
    thumb.style.height = `${height}px`
    thumb.style.top = `${offsetTop + INSET + (track - height) * done}px`
    thumb.className = 'moving'
    clearTimeout(still)
    still = window.setTimeout(() => (thumb.className = ''), 700)
  })
  let found: Entry[] = []
  let active = 0

  function mark(index: number) {
    active = index
    ;[...list.children].forEach((row, i) => row.setAttribute('aria-selected', String(i === index)))
    field.setAttribute('aria-activedescendant', `menu-${index}`)
  }
  function close() {
    layer.hidden = true
    thumb.className = ''
    field.removeAttribute('aria-controls')
    field.removeAttribute('aria-activedescendant')
  }
  function update() {
    const words = plain(field.value.slice(1)).trim()
    found = field.value[0] === '/' && document.activeElement === field ? entries().filter(({ text }) => plain(text).includes(words)) : []
    if (!found.length) return close()
    list.replaceChildren(...found.map(({ text }, i) => {
      const row = document.createElement('li')
      row.id = `menu-${i}`
      row.role = 'option'
      row.textContent = text
      return row
    }))
    list.ariaLabel = document.getElementById('choices')!.ariaLabel
    field.setAttribute('aria-controls', 'menu')
    layer.hidden = false
    thumb.className = ''
    list.scrollTop = 0
    mark(0)
  }
  function pick(index: number) {
    const { pick } = found[index]!
    field.value = ''
    field.dispatchEvent(new Event('input')) // closes the list, too
    pick()
  }

  const rowAt = (event: Event) => [...list.children].indexOf((event.target as Element).closest('li')!)
  // The cursor stays in the text box, or else the list would close before the click arrives.
  const stay = (event: Event) => {
    if (!layer.hidden && event.target !== field) event.preventDefault()
  }
  list.addEventListener('mousedown', stay)
  field.form!.addEventListener('mousedown', stay)
  list.addEventListener('mousemove', event => rowAt(event) >= 0 && mark(rowAt(event)))
  list.addEventListener('click', event => rowAt(event) >= 0 && pick(rowAt(event)))

  field.addEventListener('input', update)
  field.addEventListener('focus', update)
  field.addEventListener('blur', close)
  // Before the chat hears of it: while the list is open, Enter and the send button take the marked question.
  field.addEventListener('keydown', (event) => {
    if (layer.hidden || event.isComposing) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step) {
      mark((active + step + found.length) % found.length)
      list.children[active]!.scrollIntoView({ block: 'nearest' })
    }
    else if (event.key === 'Enter') pick(active)
    else if (event.key === 'Escape') close()
    else return
    event.preventDefault()
    event.stopImmediatePropagation()
  }, true)
  field.form!.addEventListener('submit', (event) => {
    if (layer.hidden) return
    event.preventDefault()
    event.stopImmediatePropagation()
    pick(active)
  }, true)
  update() // the / may have been faster
}
