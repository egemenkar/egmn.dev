// Helps set up the bot: prints the chat id, or sends a test message once both values are set.
// Reads .env.local through `npm run telegram`.
const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env
if (!token) {
  console.error('TELEGRAM_BOT_TOKEN is empty. Copy .env.example to .env.local and fill it in first.')
  process.exit(1)
}

async function call(method, params = {}) {
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  const { ok, result, description } = await response.json()
  if (!ok) {
    console.error(`Telegram: ${description}`)
    process.exit(1)
  }
  return result
}

if (chat) {
  await call('sendMessage', { chat_id: chat, text: 'It works 👋' })
  console.log('Sent a test message. If it is on your phone, the site can reach you.')
}
else {
  const people = new Map((await call('getUpdates'))
    .filter(({ message }) => message?.chat.type === 'private')
    .map(({ message }) => [message.chat.id, message.chat.first_name]))
  if (!people.size) console.log('No messages yet. Send your bot any message in Telegram, then run this again.')
  for (const [id, name] of people) console.log(`${name}: TELEGRAM_CHAT_ID=${id}`)
}
