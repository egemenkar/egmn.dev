import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import { GET, POST } from './api/message.ts'
import { later } from './content/languages-later.ts'
import * as config from './src/config.ts'
import { documents, renderDocument } from './src/documents.ts'
import { page } from './src/render.ts'
import vercel from './vercel.json' with { type: 'json' }

const { base, each, langs, paths } = config

/** `npm run dev` and `npm run preview` answer /api/message with the same code Vercel runs. */
async function api(req: IncomingMessage, res: ServerResponse) {
  const chunks: Buffer[] = []
  for await (const chunk of req) chunks.push(chunk)
  const headers = Object.entries(req.headers).map(([key, value]): [string, string] => [key, String(value)])
  const response = req.method === 'POST'
    ? await POST(new Request(`http://${req.headers.host}${req.url}`, { method: 'POST', headers, body: Buffer.concat(chunks) }))
    : GET()
  res.writeHead(response.status, Object.fromEntries(response.headers))
  res.end(await response.text())
}
const serveApi = (server: { middlewares: Connect.Server }) => {
  server.middlewares.use('/api/message', (req, res, next) => {
    api(req, res).catch(next)
  })
}

const documentAt = (url?: string) => documents
  .flatMap(document => langs.map(lang => ({ lang, document })))
  .find(({ lang, document }) => document.paths[lang] === url)

const site: Plugin = {
  name: 'site',
  configureServer(server) {
    serveApi(server)
    // In development there are two files; the address decides what goes into them, and in which language.
    server.middlewares.use((req, _res, next) => {
      if (langs.some(lang => paths[lang] === req.url)) req.url = `${base}index.html`
      else if (documentAt(req.url)) req.url = `${base}page.html`
      next()
    })
  },
  configurePreviewServer: serveApi,
  transformIndexHtml: {
    order: 'pre',
    // The build keeps the placeholders; scripts/prerender.mjs fills them once per language.
    handler: (html, { server, originalUrl }) => {
      if (!server) return html
      const found = documentAt(originalUrl)
      if (found) return renderDocument(html, found.lang, found.document)
      const lang = langs.find(l => paths[l] === originalUrl)
      return page(html, lang ?? langs[0]!, lang ? undefined : each(l => later[l].lost))
    },
  },
}

/** Works src/config.ts out during the build, so that no browser has to and nothing unused is in the page. */
const precomputed: Plugin = {
  name: 'precomputed',
  apply: 'build',
  load: id => (id.endsWith('/src/config.ts')
    ? Object.entries(config).filter(([, value]) => typeof value !== 'function').map(([key, value]) => `export const ${key} = ${JSON.stringify(value)}`).join('\n')
    : undefined),
}

/** `npm run preview` sends the same headers as Vercel, so a rule that breaks the page shows up here first. */
const headers = Object.fromEntries(vercel.headers.find(({ source }) => source === '/(.*)')!.headers.map(({ key, value }) => [key, value]))

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), 'TELEGRAM_'))
  return { base, plugins: [site, precomputed], preview: { headers }, build: { target: 'es2023', modulePreload: false, rollupOptions: { input: ['index.html', 'page.html', 'src/questions.ts'], preserveEntrySignatures: 'strict' } } }
})
