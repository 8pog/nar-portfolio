import fs from 'node:fs'
import { titles, render, file } from './src/render.mjs'
const base = 'https://' + fs.readFileSync('CNAME', 'utf8').trim() + '/'
if (!/^https:\/\/[a-z0-9.-]+\/$/i.test(base)) throw Error('Invalid CNAME')
for (const file of ['profile', 'music', 'bio']) {
  const obj = JSON.parse(fs.readFileSync('src/' + file + '.json', 'utf8'))
  function validate(v) {
    if (v && typeof v === 'object') Object.values(v).forEach(validate)
    else if (
      typeof v === 'string' &&
      (/[<>"]/.test(v) || /^(javascript|data|http):/i.test(v.trim()))
    )
      throw Error('Invalid text or URL in ' + file)
  }
  validate(obj)
}
const urls = []
for (const ar of [false, true])
  for (const id in titles) {
    const {
      header,
      main,
      footer,
      heading,
      desc,
      language,
      music,
      settings,
      search,
      close,
      pages,
      button,
      socialsBar,
      icon,
      tracks,
      profile,
      t,
      link,
      label,
    } = render(id, ar)
    const lang = t('en', 'ar'),
      path = file(id, ar),
      url = base + (path === 'index.html' ? '' : path)
    urls.push(url)
    const title =
      id === 'index'
        ? 'ABU NAR — ' + t('Digital Experience', 'التجربة الرقمية')
        : heading + ' · ABU NAR'
    const modal = (name, title, html) =>
      `<dialog id="${name}" aria-label="${title}"><div class="row"><h2>${title}</h2>${close}</div>${html}</dialog>`
    const preferences = {
      light: t('Light theme', 'المظهر الفاتح'),
      quiet: t('Reduce motion', 'تقليل الحركة'),
      lite: t('Performance mode', 'وضع الأداء'),
      still: t('Disable background effects', 'إيقاف تأثيرات الخلفية'),
      skip: t('Skip intro', 'تخطي المقدمة'),
      fx: t('Interface sounds', 'أصوات الواجهة'),
    }
    const menu = modal(
      'menu',
      t('Menu', 'القائمة'),
      `<nav>${pages.map((k, i) => link(k, `<small>${String(i + 1).padStart(2, '0')}</small>${label(k)}`)).join('')}</nav><div class="buttons">${language}<button data-do="settings">${icon('settings-2')} ${settings}</button><button data-do="player">${icon('audio-lines')} ${music}</button></div>${socialsBar}`,
    )
    const prefs = modal(
      'settings',
      settings,
      Object.entries(preferences)
        .map(
          ([k, v]) =>
            `<label>${v}<input type="checkbox" data-pref="${k}"></label>`,
        )
        .join('') +
        `<label>${t('Effect volume', 'مستوى المؤثرات')}<input type="range" data-pref="volume" value="30"></label><div class="buttons">${language}<button data-do="reset">${t('Reset', 'إعادة الضبط')}</button><button data-do="player">${music}</button></div>`,
    )
    const find = modal(
      'search',
      search,
      `<input autofocus type="search" id="query" autocomplete="off" aria-label="${search}" placeholder="${t('Pages, projects or commands…', 'صفحات أو مشاريع أو أوامر…')}"><div id="results"></div>`,
    )
    const player = modal(
      'player',
      'Spotify',
      `<div class="track" dir="ltr"><img id="album" width="56" height="56" alt=""><div><strong data-song>505</strong><small data-artist>Arctic Monkeys</small></div>${icon('Spotify')}</div><div id="embed"></div><p id="status" role="status"></p>
 <div class="transport" dir="ltr">${[
   ['prev', 'Previous', 'السابق', 'skip-back'],
   ['back', '−10s', '−10 ث', 'rotate-ccw'],
   ['toggle', 'Play / Pause', 'تشغيل أو إيقاف مؤقت', 'play'],
   ['stop', 'Stop', 'إيقاف', 'square'],
   ['forward', '+10s', '+10 ث', 'rotate-cw'],
   ['next', 'Next', 'التالي', 'skip-forward'],
 ]
   .map(([a, b, c, n]) => button(a, t(b, c), n))
   .join('')}</div>
 <div dir="ltr" class="row"><a id="source" target="_blank" rel="noopener noreferrer">Spotify ↗</a><a target="_blank" rel="noopener noreferrer" href="${profile.playlist}">${t('Full playlist', 'القائمة الكاملة')} ↗</a></div><div class="playlist">${tracks.map(([song, artist], i) => `<button data-track="${i}" dir="ltr">${song}<small>${artist}</small></button>`).join('')}</div>`,
    )
    const data = {
      id,
      titles,
      preferences,
      tracks,
      projects: profile.projects,
      socials: profile.socials,
      playlist: profile.playlist,
      play: icon('play'),
      pause: icon('pause'),
    }
    fs.writeFileSync(
      path,
      `<!doctype html><html lang="${lang}" dir="${t('ltr', 'rtl')}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}"><meta name="theme-color" content="#080808"><meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ar" href="${base + file(id, true)}"><link rel="alternate" hreflang="en" href="${base + (id === 'index' ? '' : file(id, false))}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${base}assets/social.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/icon.png"><link rel="apple-touch-icon" href="assets/icon.png">${id === 'index' ? '<link rel="preload" href="assets/anton.woff2" as="font" type="font/woff2" crossorigin>' : ''}<link rel="stylesheet" href="src/style.css">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ABU NAR', url: base, author: { '@type': 'Person', name: 'Ahmad', alternateName: 'ABU NAR', sameAs: profile.socials.map((x) => x[2]).filter(Boolean) } })}</script>
<script id="data" type="application/json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script><script defer src="src/app.js"></script><script defer src="src/music.js"></script>
</head><body><div id="site">${header}${main}${footer}${menu}${prefs}${find}${modal('media', 'NAR', '<div id="viewer"></div>')}<div id="notice" role="status"></div></div>${player}<dialog id="intro"><img src="assets/logo.png" alt="NAR"><button data-do="close">${t('Skip intro', 'تخطي المقدمة')}</button></dialog></body></html>`,
    )
  }
fs.writeFileSync(
  'sitemap.xml',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map((u) => '<url><loc>' + u + '</loc></url>').join('') +
    '</urlset>',
)
fs.writeFileSync(
  'robots.txt',
  'User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n',
)
fs.writeFileSync(
  '404.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 · NAR</title><style>body{background:#080808;color:white;text-align:center;font:18px system-ui;padding:10vh 0}h1{font:bold 22vw/1 system-ui;color:#ff6500;margin:0}a{display:inline-block;color:white;margin:16px}</style><h1>404</h1><p>Page not found · <span lang="ar">الصفحة غير موجودة</span></p><a href="${base}">Home</a><a href="${base}ar-index.html">الرئيسية</a><a href="${base}projects.html">Projects</a><a href="${base}index.html#search">Search</a><script>for(const a of document.links)a.href=(location.pathname.startsWith('/nar-portfolio/')?'/nar-portfolio/':'/')+a.pathname.slice(1)+a.hash</script></html>`,
)
console.log(urls.length, 'pages built')
for (const prefix of ['', 'ar-']) {
  const target = prefix + 'projects.html'
  fs.writeFileSync(prefix+'portfolio.html', `<!doctype html><html lang="${prefix?'ar':'en'}"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"><title>NAR</title><a href="${target}">${prefix?'المشاريع':'Projects'}</a></html>`)
}
