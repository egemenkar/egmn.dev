// Drives a local Chrome over the DevTools protocol, with nothing to install.
// Set CHROME_PATH to override the macOS default.
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const executable = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

export const wait = ms => new Promise(resolve => setTimeout(resolve, ms))

/** Opens a headless browser and passes `send(method, params)` for one page to `run`. */
export async function withPage(run, flags = []) {
  const profile = mkdtempSync(join(tmpdir(), 'bubblefolio-'))
  const chrome = spawn(executable, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--no-first-run', '--hide-scrollbars', ...flags, 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe'] })
  const exited = new Promise(resolve => chrome.once('exit', resolve))

  try {
    const port = await new Promise((resolve, reject) => {
      let log = ''
      chrome.once('error', reject)
      chrome.stderr.on('data', (chunk) => {
        log += chunk
        const match = log.match(/ws:\/\/127\.0\.0\.1:(\d+)/)
        if (match) resolve(match[1])
      })
    })
    const [page] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter(({ type }) => type === 'page')
    const socket = new WebSocket(page.webSocketDebuggerUrl)
    await new Promise(resolve => socket.addEventListener('open', resolve, { once: true }))

    let id = 0
    const pending = new Map()
    socket.addEventListener('message', ({ data }) => {
      const message = JSON.parse(data)
      const waiting = pending.get(message.id)
      if (!waiting) return
      pending.delete(message.id)
      if (message.error) waiting.reject(new Error(message.error.message))
      else waiting.resolve(message.result)
    })
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
    const evaluate = async (expression) => {
      const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
      return result.value
    }
    const size = (width, height, scale = 1) =>
      send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false })
    const screenshot = async options =>
      Buffer.from((await send('Page.captureScreenshot', { format: 'png', ...options })).data, 'base64')

    return await run({ send, evaluate, size, screenshot })
  }
  finally {
    chrome.kill()
    await exited
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
    }
    catch { /* still being written to; the system empties its temporary folder itself */ }
  }
}
