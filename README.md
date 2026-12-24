# egmn.dev

Personal site of Egemen Kar, Head of Frontend. It is a chat: the page says hello, visitors pick a question or write a message, and messages arrive in Telegram together with the visitor's email address.

Plain TypeScript and CSS, built with Vite. Every page is one HTML file with its styles and script inside (what recognises typed questions is loaded when someone starts to write); there is no framework and no AI behind the answers.

The engine is shared with [bubblefolio](https://egemenkar.github.io/bubblefolio/), the open source template that grew out of this site. Everything that is only about me is in [`content/`](content); `cv/`, `docs/` and `public/` have the rest.

## Changing what it says

- [`content/chat.ts`](content/chat.ts): `hello` and `intro`, the first messages, and `topics`, the questions on offer with their answers. An answer is a list of bubbles: a text, a list (`rows`) or dated steps (`steps`).
- [`content/site.ts`](content/site.ts): address, job, links, email, description for search engines, and the switches for the visit counter and the line under the text box.
- [`content/profile.ts`](content/profile.ts): the page behind the picture and name. A test compares its dates with the CV.
- [`content/questions.ts`](content/questions.ts): visitors can also type a question. The usual ways of asking come with the languages ([`src/languages/`](src/languages)); here are the ones that only fit this site, and a few short answers. Typing `/` opens a list of all questions. Anything unknown gets an apology and the hint to leave a message; nothing is sent until the visitor chooses that.
- [`content/privacy.ts`](content/privacy.ts): the privacy notice and its summary.
- [`content/egmn.test.mjs`](content/egmn.test.mjs): rules for this site only, such as words and facts that must not appear.

After changing the picture (`content/photo.jpg`, `content/photo.ts`), the mark (`content/mark.svg`) or the first messages, run `npm run build && npm run images && npm run build` (needs a local Chrome) to redraw the avatar, the icons and the social card.

The CV is separate: edit `cv/cv.html`, then run `npm run cv` to rebuild `public/egemen-kar-cv.pdf`. The public CV deliberately has no phone number.

## Messages to Telegram

[`api/message.ts`](api/message.ts) runs as a Vercel Function and needs two environment variables. Until they are set, visitors see "Not delivered" with a link to send an email instead.

1. In Telegram, open [@BotFather](https://t.me/BotFather), send `/newbot` and copy the token.
2. `cp .env.example .env.local` and fill in `TELEGRAM_BOT_TOKEN`.
3. Send your new bot any message, run `npm run telegram`, and put the number it prints in `TELEGRAM_CHAT_ID`.
4. Run `npm run telegram` again: a test message should arrive.
5. Add both variables on Vercel (Project Settings, Environment Variables), marked as sensitive and for Production only, and redeploy.

Nothing is stored or logged by the site. What keeps most spam out, without a captcha:

- a signed ticket the page fetches when someone starts to write; a message needs one that is 3 seconds to 3 hours old
- a check that mail can arrive at the domain of the address; if not, the page asks for the address again
- a hidden field, an origin check, and a limit for each sender and ticket: after 5 messages within 10 minutes the next one has to wait 10 minutes
- a limit for everybody together: 30 messages within 10 minutes; above it the page offers the email link

Both limits are kept in memory, so they hold per running instance. The one that counts across all of them is a rate limit in the Vercel dashboard (Firewall, new rule: path equals `/api/message`, limit by IP address, 20 requests in 10 minutes).

### Security headers

They are in `vercel.json`, and `npm run preview` sends them too. The rule for the script of a page is in the page itself, because `scripts/prerender.mjs` has to calculate it with every build. Anything new from another domain has to be allowed in both places.

### Consent

The address step asks for explicit consent and links to the privacy notice ([`content/privacy.ts`](content/privacy.ts), at `/privacy/` and `/tr/aydinlatma/`). The note at the top of the chat leads to a short summary of it (`/about-this-chat/`, `/tr/sohbet-hakkinda/`). Each Telegram message ends with the time of the consent and the version of the text, which is the only record of it. The conversation itself is kept in the visitor's browser: in `sessionStorage` until the tab closes, and after consent in `localStorage` for 30 days. Visitors can delete it on the profile page. When the notice or the consent text changes, change `noticeVersion` in `content/site.ts` too.

## Development

```bash
npm install
npm run dev       # http://localhost:5173, answers /api/message too
npm run build     # finished pages in dist/
npm test          # checks the copy, the function and dist/, so build first
npm run lint
```

## License

[MIT](https://choosealicense.com/licenses/mit/). Geist is self-hosted under the SIL Open Font License (see `public/fonts`).
