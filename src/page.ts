// All there is to run on the profile and the privacy notice.
// It imports nothing: what it needs is in the page, see documents.ts.
const back = document.querySelector<HTMLAnchorElement>('.back')!
back.addEventListener('click', (event) => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || history.length < 2 || !document.referrer) return
  const from = new URL(document.referrer)
  if (from.origin !== location.origin || from.pathname !== back.pathname) return
  // Straight from the chat: a step back finds it exactly as it was left.
  event.preventDefault()
  history.back()
})

// Put together here, so the address is never in the page as plain text.
const mail = document.querySelector<HTMLAnchorElement>('#mail')
if (mail) {
  mail.textContent = `${mail.dataset.user}@${mail.dataset.host}`
  mail.href = `mailto:${mail.textContent}`
}

const clear = document.querySelector<HTMLButtonElement>('#clear')
if (clear) {
  clear.hidden = false
  clear.addEventListener('click', () => {
    const { sure, key } = clear.dataset
    if (!confirm(sure)) return
    try {
      localStorage.removeItem(key!)
      sessionStorage.removeItem(key!)
    }
    catch { /* nothing was kept */ }
    location.replace(back.href) // the chat, from the beginning
  })
}
