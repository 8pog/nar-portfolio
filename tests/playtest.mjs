import { chromium } from 'playwright-core'
import { serve } from '../serve.mjs'

const server = serve(),
  b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
try {
  let p = await b.newPage({ reducedMotion: 'reduce' })
  p.on('pageerror', (e) => console.log(e.message))
  p.setDefaultTimeout(12000)
  await p.goto('http://127.0.0.1:4173/nar-portfolio/')
  await p.click('.sound')
  await p.waitForSelector('[data-do=toggle]:enabled')
  await p.waitForTimeout(1500)
  console.log('initial', await p.locator('html').getAttribute('class'))
  await p.click('[data-do=toggle]')
  await p.waitForSelector('html.playing')
  console.log('playing')
  await p.keyboard.press('Escape')
  await p.click('.copy .primary')
  await p.waitForSelector('#filter')
  await p.click('.bar .language')
  await p.waitForSelector('html[dir=rtl].playing')
  console.log('persisted', p.frames().length)
  await p.click('.sound')
  await p.click('[data-do=forward]')
  await p.click('[data-do=back]')
  await p.click('[data-do=stop]')
  await p.waitForSelector('html:not(.playing)')
  console.log('stopped')
  await p.click('[data-do=next]')
  await p.waitForSelector('[data-do=toggle]:enabled')
  console.log(await p.locator('#player [data-song]').innerText())
} finally {
  await b.close()
  server.closeAllConnections()
  server.close()
}
