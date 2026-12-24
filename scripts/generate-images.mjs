// Regenerates the avatar, the icons and the pictures for shared links. Run `npm run build` first, then `npm run images`,
// after changing the picture, the mark, the name, the job or the first message. Outputs are committed to public/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { preview } from 'vite'
import { hello } from '../content/chat.ts'
import { photo } from '../content/photo.ts'
import { site } from '../content/site.ts'
import { base, langs } from '../src/config.ts'
import { cardFile, escape, status } from '../src/render.ts'
import { wait, withPage } from './chrome.mjs'

const publicDir = resolve(import.meta.dirname, '..', 'public')
const save = (file, data) => writeFileSync(join(publicDir, file), data)

// The mark is drawn once, in content/mark.svg. Phones cut the corners of an icon themselves, so there the colour of its first
// shape fills the whole square.
const drawing = readFileSync(resolve(import.meta.dirname, '..', 'content', 'mark.svg'), 'utf8')
const [, tile] = drawing.match(/fill="(#\w+)"/)
const mark = square => (square ? drawing.replace(/(<svg[^>]*>)/, `$1<rect width="32" height="32" fill="${tile}"/>`) : drawing)

save('favicon.svg', drawing)

const icons = [
  ['apple-touch-icon.png', 180, true],
  ['android-chrome-192x192.png', 192],
  ['android-chrome-512x512.png', 512],
  ['favicon-32x32.png', 32],
  ['favicon-16x16.png', 16],
]

const server = await preview({ preview: { port: 4179, strictPort: true }, logLevel: 'error' })
try {
  await withPage(async ({ send, evaluate, size, screenshot }) => {
    // The face from the profile picture: small for the top of the chat, larger for the profile. Without one, the initials.
    const picture = photo.file && readFileSync(resolve(import.meta.dirname, '..', 'content', photo.file)).toString('base64')
    const [first, ...others] = site.name.split(/\s+/)
    const initials = [first, others.at(-1)].map(word => word?.[0] ?? '').join('')
    await send('Page.navigate', { url: `http://localhost:4179${base}` })
    await wait(800)
    mkdirSync(join(publicDir, 'images'), { recursive: true })
    for (const [name, size] of [['avatar', 120], ['portrait', 290]]) {
      const face = await evaluate(`(async () => {
        const canvas = Object.assign(document.createElement('canvas'), { width: ${size}, height: ${size} })
        const context = canvas.getContext('2d')
        ${picture
          ? `const image = Object.assign(new Image(), { src: 'data:image/*;base64,${picture}' })
        await image.decode()
        const side = ${photo.size} || Math.min(image.naturalWidth, image.naturalHeight)
        context.drawImage(image, ${photo.x}, ${photo.y}, side, side, 0, 0, ${size}, ${size})`
          : `context.fillStyle = '#29323f'
        context.fillRect(0, 0, ${size}, ${size})
        context.fillStyle = '#e8edf2'
        context.font = '600 ${size * 0.4}px ' + getComputedStyle(document.body).fontFamily
        context.textAlign = 'center'
        const { actualBoundingBoxAscent: up, actualBoundingBoxDescent: down } = context.measureText(${JSON.stringify(initials)})
        context.fillText(${JSON.stringify(initials)}, ${size / 2}, (${size} + up - down) / 2)`}
        return canvas.toDataURL('image/webp', 0.82).split(',')[1]
      })()`)
      save(`images/${name}.webp`, Buffer.from(face, 'base64'))
    }

    // The picture for shared links, one for each language. Most apps show it as small as a stamp and some cut out the
    // square in the middle, so there is little on it, large and centred.
    await size(1200, 630)
    const face = readFileSync(join(publicDir, 'images', 'portrait.webp')).toString('base64')
    for (const lang of langs) {
      await send('Page.navigate', { url: `http://localhost:4179${base}` })
      await wait(1200)
      await evaluate(`(async () => {
        document.body.innerHTML = ${JSON.stringify(`<style>
          body { display: grid; place-content: center; justify-items: center; height: 100vh; padding: 0; background: radial-gradient(60rem 32rem at 50% 50%, #0a0e14 35%, transparent), url('${base}images/doodles.svg') 50% 50% / 609px; }
          .face { display: flex; align-items: flex-end; gap: 22px; }
          .face img { width: 236px; height: 236px; border-radius: 50%; }
          .face p { margin-bottom: 26px; padding: 22px 38px; border-radius: 48px 48px 48px 12px; background: var(--blue); color: #fff; font-size: 62px; line-height: 1.2; white-space: nowrap; }
          h1 { margin-top: 34px; font-size: 100px; font-weight: 650; line-height: 1.1; letter-spacing: -0.045em; white-space: nowrap; }
          .job { margin-top: 8px; color: var(--soft); font-size: 44px; line-height: 1.3; white-space: nowrap; }
        </style>
        <div class="face"><img src="data:image/webp;base64,${face}" alt=""><p>${escape(hello[lang])}</p></div><h1>${escape(site.name)}</h1><p class="job">${status(lang)}</p>`)}
        await Promise.all([document.fonts.ready, document.querySelector('img').decode()])
        // Long names and jobs get smaller instead of leaving the picture.
        for (const line of document.querySelectorAll('h1, .job')) {
          const wide = line.getBoundingClientRect().width
          if (wide > 1080) line.style.fontSize = parseFloat(getComputedStyle(line).fontSize) * 1080 / wide + 'px'
        }
      })()`)
      await wait(300)
      save(cardFile(lang), await screenshot())
    }

    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })
    const small = []
    for (const [file, side, square] of icons) {
      await size(side, side)
      const svg = Buffer.from(mark(square)).toString('base64')
      await send('Page.navigate', { url: `data:text/html,<body style="margin:0"><img style="display:block;width:100vw" src="data:image/svg+xml;base64,${svg}">` })
      await wait(150)
      const png = await screenshot()
      save(file, png)
      if (side <= 32) small.unshift({ side, png })
    }
    save('favicon.ico', ico(small))
  })
}
finally {
  await server.close()
}

/** An ICO file is a small directory in front of the PNGs. */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ side, png }, i) => {
    const entry = 6 + 16 * i
    header.writeUInt8(side, entry)
    header.writeUInt8(side, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(png.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += png.length
  })
  return Buffer.concat([header, ...images.map(({ png }) => png)])
}

console.log(`Wrote the avatar, the icons and ${langs.map(cardFile).join(', ')} to public/`)
