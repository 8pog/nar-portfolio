import { firefox, webkit, chromium } from 'playwright-core'
import { serve } from '../serve.mjs'

const server = serve()
for (const engine of [firefox, webkit, chromium]) {
  let browser
  try {
    browser = await engine.launch(
      engine === chromium ? { channel: 'chrome' } : {},
    )
    console.log(engine.name(), browser.version())
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(6000)
    p.on('pageerror', (e) => console.log('error', e.message))
    await p.goto('http://127.0.0.1:4173/nar-portfolio/')
    await p.tap('[data-do=menu]')
    await p.tap('#menu a[href="about.html"]')
    await p.waitForSelector('article')
    await p.tap('.actions .language')
    await p.waitForSelector('html[dir=rtl]')
    await p.tap('.actions [data-do=search]')
    await p.fill('#query', 'hub')
    await p.keyboard.press('Enter')
    await p.waitForSelector('[data-expand]')
    await p.goBack()
    await p.waitForSelector('article')
    console.log('ok')
  } catch (e) {
    console.log(e.message.slice(0, 350))
  } finally {
    await browser?.close()
  }
}
server.closeAllConnections()
server.close()
