// Turns the build into finished pages, one per language, and writes 404.html and the small files around them.
// Styles and script go into the page itself, so the first response is all it takes to start the conversation.
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { later } from '../content/languages-later.ts'
import { site } from '../content/site.ts'
import { base, each, langs, paths } from '../src/config.ts'
import { documents, renderDocument } from '../src/documents.ts'
import { full, page } from '../src/render.ts'

const dist = resolve(import.meta.dirname, '..', 'dist')
/** Addresses start with the folder the site is in, files in dist/ do not. */
const local = path => path.replace(base, '/')
const read = file => readFileSync(join(dist, local(file)), 'utf8').trim()
const template = read('index.html')
const documentTemplate = read('page.html')

// The page loads this one later. It stays a file of its own, under a name that changes with its content.
const questions = readdirSync(join(dist, 'assets')).find(name => /^questions-.*\.js$/.test(name))

/**
 * Lets the browser run the script of this page and no other that turns up in it. The other rules are in vercel.json;
 * this one has to be here, because the fingerprint changes with every edit.
 */
const allow = script => `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'sha256-${createHash('sha256').update(script).digest('base64')}'${site.analytics ? ' https://scripts.simpleanalyticscdn.com' : ''}" />`

function write(file, html) {
  let script = ''
  const inlined = html
    .replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => `<style>${read(href)}</style>`)
    .replace(/\s*<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_, src) => {
      // Code shared by two pages ends up in a file of its own, which would be missing from the finished site.
      const code = read(src).replace('/src/questions.ts', `${base}assets/${questions}`).replace(/^\/\*.*?\*\//, '')
      if (/\b(?:from|import)\s*\(?["'`]\.?\//.test(code)) throw new Error(`${src} imports another file, so ${file} would not run`)
      script = code.replaceAll('</script', '<\\/script')
      return ''
    })
    .replace('<meta charset="utf-8" />', charset => charset + allow(script))
    .replace(/^.*<\/head>/s, head => head.replace(/>\s+</g, '><'))
    .replace('</body>', () => (script ? `  <script type="module">${script}</script>\n  </body>` : '</body>'))
  mkdirSync(join(dist, file, '..'), { recursive: true })
  writeFileSync(join(dist, file), inlined)
}

for (const lang of langs) {
  write(join(local(paths[lang]), 'index.html'), page(template, lang))
  for (const document of documents) write(join(local(document.paths[lang]), 'index.html'), renderDocument(documentTemplate, lang, document))
}
write('404.html', page(template, langs[0], each(lang => later[lang].lost)))
if (/\b(?:from|import)\s*["'`]/.test(read(`assets/${questions}`))) throw new Error('questions.ts imports another file, which is about to be removed')
for (const name of readdirSync(join(dist, 'assets'))) if (name !== questions) rmSync(join(dist, 'assets', name))
rmSync(join(dist, 'page.html'))

const groups = [paths, ...documents.map(document => document.paths)]

const alternates = group => langs.map(l => `    <xhtml:link rel="alternate" hreflang="${l}" href="${full(group[l])}"/>`).join('\n')
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${groups.flatMap(group => langs.map(l => `  <url>\n    <loc>${full(group[l])}</loc>${langs.length > 1 ? `\n${alternates(group)}` : ''}\n  </url>`)).join('\n')}
</urlset>
`)

writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${full(`${base}sitemap.xml`)}\n`)
writeFileSync(join(dist, 'site.webmanifest'), JSON.stringify({
  name: site.name,
  short_name: site.name,
  icons: [192, 512].map(size => ({ src: `${base}android-chrome-${size}x${size}.png`, sizes: `${size}x${size}`, type: 'image/png' })),
  theme_color: '#0A0E14',
  background_color: '#0A0E14',
  display: 'browser',
}, null, 2))

console.log(`Wrote ${groups.flatMap(Object.values).join(', ')}, 404.html, sitemap.xml, robots.txt and site.webmanifest`)
