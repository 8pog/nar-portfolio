import { writeFile } from 'node:fs/promises'

// Only values already published on the portfolio may be synchronized.
const id = '76561199822552698'
const base = 'https://steamcommunity.com/profiles/' + id + '/'
const paths = ['badges', 'awards', 'myworkshopfiles', 'images', 'screenshots']
async function download(path) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(base + path, {
        signal: AbortSignal.timeout(15000),
        redirect: 'error',
      })
      if (!r.ok) throw new Error('Steam HTTP ' + r.status)
      return await r.text()
    } catch (error) {
      if (attempt) throw error
      await new Promise((resolve) => setTimeout(resolve, 2500))
    }
  }
}
const xml = await download('?xml=1')
if (!xml.includes('<steamID64>' + id + '</steamID64>'))
  throw Error('Unrecognized Steam response')
const updated = new Date().toISOString()
let result
if (xml.includes('<privacyState>public</privacyState>')) {
  const html = await download('?l=english')
  const number = (value) => {
    if (!value || !/^[0-9,]{1,10}$/.test(value))
      throw Error('Incomplete public profile')
    return Number(value.replaceAll(',', ''))
  }
  const level = number(
    html.match(/class="friendPlayerLevelNum">([0-9]+)</)?.[1],
  )
  const counts = {}
  for (const path of paths) {
    const part = html
      .split('href="' + base + path + '/"')
      .slice(1)
      .map((s) => s.split('</a>')[0])
      .find((s) => s.includes('profile_count_link_total'))
    counts[path] = number(
      part?.match(/profile_count_link_total">\s*([0-9,]+)/)?.[1],
    )
  }
  result = { updated, level, counts }
} else if (
  /<privacyState>(private|friendsonly|friendsOnly)<\/privacyState>/.test(xml)
) {
  result = { updated, hidden: true }
} else throw Error('Unknown privacy status')
await writeFile('steam.json', JSON.stringify(result, null, 2) + '\n')
