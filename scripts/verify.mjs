// Browser check of the built page: both languages at two widths, every button and slider, page keys, start language.
// Usage: npm run build && CHROME=/path/to/chrome node scripts/verify.mjs
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const PORT = 4310
const DEBUG = PORT + 100
const URL_ = `http://localhost:${PORT}/`
const profile = mkdtempSync(join(tmpdir(), 'verify-'))
const server = spawn('node_modules/.bin/vite', ['preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })
const chrome = spawn(
  process.env.CHROME ?? 'google-chrome',
  ['--headless', '--no-sandbox', '--disable-gpu', '--lang=ja', '--accept-lang=ja', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' },
)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const failures = []
const check = (ok, name) => {
  if (!ok) failures.push(name)
}

async function until(f) {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(`preview server stopped: is port ${PORT} taken?`)
    const v = await f().catch(() => null)
    if (v) return v
    await sleep(100)
  }
  throw new Error('browser or preview server did not start')
}

async function run() {
  await until(async () => (await fetch(URL_)).ok)
  const page = await until(async () => (await (await fetch(`http://127.0.0.1:${DEBUG}/json`)).json()).find((t) => t.type === 'page'))
  const ws = new WebSocket(page.webSocketDebuggerUrl)
  await new Promise((r) => (ws.onopen = r))
  const waiting = new Map()
  let id = 0
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data)
    if (m.id) waiting.get(m.id)(m.result)
    else if (m.method === 'Runtime.exceptionThrown' || (m.method === 'Log.entryAdded' && m.params.entry.level === 'error'))
      failures.push(`console: ${JSON.stringify(m.params).slice(0, 300)}`)
  }
  const send = (method, params = {}) =>
    new Promise((r) => {
      waiting.set(++id, r)
      ws.send(JSON.stringify({ id, method, params }))
    })
  const ev = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result?.value
  const press = async (key) => {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key })
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key })
    await sleep(80)
  }
  const open = async (query = '') => {
    await send('Page.navigate', { url: URL_ + query })
    await until(() => ev(`location.search === '${query}' && document.querySelectorAll('.toc a').length > 0`))
    await sleep(150)
  }
  for (const d of ['Page', 'Runtime', 'Log']) await send(`${d}.enable`)

  await open()
  check((await ev('document.documentElement.lang')) === 'en', 'first visit with a Japanese browser is not English')

  for (const width of [1280, 390]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false })
    for (const lang of ['en', 'ja']) {
      await open(`?lang=${lang}`)
      check((await ev('document.documentElement.lang')) === lang, `?lang=${lang} ignored`)
      const wide = await ev(`(async () => {
        const bad = []
        const look = async (name) => {
          await new Promise((r) => setTimeout(r, 20))
          const e = document.documentElement
          if (e.scrollWidth > e.clientWidth) bad.push(name + ' ' + e.scrollWidth)
          if (/NaN|undefined|Infinity/.test(document.body.innerText)) bad.push(name + ' bad number')
        }
        document.querySelectorAll('details').forEach((d) => (d.open = true))
        await look('open')
        for (const b of [...document.querySelectorAll('.seg button')]) { b.click(); await look(b.id) }
        const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
        for (const s of [...document.querySelectorAll('input[type=range]')])
          for (const v of [s.min, s.max]) { set.call(s, v); s.dispatchEvent(new Event('input', { bubbles: true })); await look('slider ' + (s.id || s.max)) }
        window.__bad = bad
        window.__done = true
      })() && 0`)
      check(wide === 0, 'page script failed')
      await until(() => ev('window.__done'))
      for (const b of await ev('window.__bad')) failures.push(`${width} ${lang}: ${b}`)
    }
  }

  await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false })
  await open('?lang=en')
  const ids = await ev(`[...document.querySelectorAll('.toc a')].map((a) => a.hash)`)
  for (const h of ids) {
    await press('ArrowRight')
    check((await ev('location.hash')) === h, `ArrowRight does not reach ${h}`)
    check(await ev(`(() => { const y = document.querySelector('${h}').getBoundingClientRect().top; return y > -5 && y < 850 })()`), `${h} not in view`)
  }
  await press('ArrowLeft')
  check((await ev('location.hash')) === ids.at(-2), 'ArrowLeft does not go back one chapter')
  await press('h')
  check((await ev('scrollY')) === 0, 'H does not go to the top')
  await press('l')
  check((await ev('document.documentElement.lang')) === 'ja', 'L does not switch the language')
  await ev(`document.querySelector('input[type=range]').focus({ preventScroll: true })`)
  const before = await ev('scrollY')
  await press('ArrowRight')
  check((await ev('scrollY')) === before, 'an arrow on a slider changes the chapter')
  await press('Escape')
  check((await ev('document.activeElement.tagName')) === 'BODY', 'Esc does not leave the slider')
  ws.close()
}

try {
  await run()
} catch (e) {
  failures.push(String(e))
} finally {
  chrome.kill()
  server.kill()
  await sleep(500)
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
for (const f of failures) console.log(`FAIL ${f}`)
console.log(failures.length ? `${failures.length} failed` : 'browser check passed')
process.exit(failures.length ? 1 : 0)
