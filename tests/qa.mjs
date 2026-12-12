import { chromium } from 'playwright-core'
import { serve } from '../serve.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8')

const server = serve(),
  b = await chromium.launch({ channel: process.argv[2] || 'chrome' })
const base = 'http://127.0.0.1:4173/nar-portfolio/'
console.log(b.version())
const errs = []
function log(p) {
  p.on('pageerror', (e) => {
    console.log(e.message)
    errs.push(e.message)
  })
  p.setDefaultTimeout(5000)
}
async function check(p) {
  await p.addScriptTag({ content: axe })
  const v = await p.evaluate(async () =>
    (
      await axe.run({
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
        },
      })
    ).violations.map((x) => [
      x.id,
      x.nodes[0].target,
      x.nodes[0].failureSummary,
    ]),
  )
  if (v.length) {
    console.log(p.url(), v)
    errs.push(p.url())
  }
}
try {
  let p = await b.newPage({
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  log(p)
  await p.goto(base)
  await p.waitForSelector('#intro[open]')
  await p.keyboard.press('Escape')
  await p.click('.copy .primary')
  await p.waitForSelector('#filter')
  await p.fill('#filter', 'python')
  assert.equal(await p.locator('.card:visible').count(), 1)
  await p.fill('#filter', 'foo-no-match')
  await p.waitForSelector('#empty')
  await p.fill('#filter', '')
  await p.click('[data-kind="Software"]')
  await p.click('.card:visible')
  await p.waitForSelector('[data-expand]')
  await p.click('[data-expand]')
  await p.keyboard.press('Escape')
  await p.goBack()
  await p.waitForSelector('#filter')
  await p.goForward()
  await p.waitForSelector('[data-expand]')
  await p.keyboard.press('Control+k')
  await p.fill('#query', 'الألعاب')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await p.waitForSelector('.steam')
  await p.click('.actions .language')
  await p.waitForSelector('html[dir=rtl]')
  await p.reload()
  await p.click('[data-do=menu]')
  await p.click('[data-do=settings]')
  await p.check('[data-pref=lite]')
  await p.keyboard.press('Escape')
  await p.reload()
  await p.waitForSelector('html.lite')
  await p.click('.bar a[href="ar-contact.html"]')
  await p.click('[data-user="8pog"]')
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), '8pog')
  await p.click('.bar .logo')
  await p.click('[data-film]')
  await p.waitForFunction(
    () => document.querySelector('video')?.currentTime > 0,
  )
  await p.keyboard.press('Escape')
  await p.route('https://open.spotify.com/**', (r) => r.abort())
  await p.click('.sound')
  await p.waitForFunction(() =>
    document.querySelector('#status').textContent.includes('تعذر'),
  )
  await p.click('[data-do=next]')
  await p.waitForSelector('[data-track="1"][aria-current]')
  await p.keyboard.press('Escape')
  await p.goto(base + 'nested/no-route', { waitUntil: 'domcontentloaded' })
  await p.click('a[href$="#search"]')
  await p.waitForSelector('#query')
  console.log('flows pass')
  p = await b.newPage({ reducedMotion: 'reduce' })
  log(p)
  await p.route('https://api.github.com/**', (r) =>
    r.fulfill({
      status: 429,
      body: '{}',
      headers: { 'access-control-allow-origin': '*' },
    }),
  )
  for (const f of fs
    .readdirSync('.')
    .filter((f) => f.endsWith('.html') && f !== '404.html')) {
    await p.goto(base + f)
    await p.evaluate(() => document.fonts.ready)
    if (f === 'projects.html')
      await p.waitForFunction(() =>
        document.querySelector('#github').textContent.includes('unavailable'),
      )
    await check(p)
    for (const w of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560]) {
      await p.setViewportSize({ width: w, height: w < 700 ? 844 : 900 })
      const bad = await p.evaluate(() =>
        [...document.querySelectorAll('body, .copy h1,.bar,.btn,.card')]
          .filter((x) => x.scrollWidth > x.clientWidth + 2)
          .map((x) => [x.tagName, x.className, x.scrollWidth, x.clientWidth]),
      )
      if (bad.length) {
        console.log(f, w, bad)
        errs.push(f)
      }
    }
  }
  console.log('sizes done')
  await p.setViewportSize({ width: 375, height: 812 })
  await p.goto(base)
  await p.click('[data-do=menu]')
  await check(p)
  await p.click('#menu a[href="projects.html"]')
  await p.waitForSelector('#filter')
  await p.keyboard.press('Control+k')
  await check(p)
  await p.keyboard.press('Escape')
  let no = await b.newPage({ javaScriptEnabled: false })
  await no.goto(base + 'ar-projects.html')
  assert.equal(await no.locator('.card:visible').count(), 3)
  let blocked = await b.newPage()
  log(blocked)
  await blocked.addInitScript(() => {
    for (const name of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, name, {
        get() {
          throw Error('blocked')
        },
      })
  })
  await blocked.goto(base)
  await blocked.click('.copy .primary')
  await blocked.waitForSelector('#filter')
  assert.deepEqual(errs, [])
  console.log('finished without uncaught errors')
} finally {
  await b.close()
  server.closeAllConnections()
  server.close()
}
