'use strict'
const $ = (s, scope = document) => scope.querySelector(s),
  all = (s, scope = document) => [...scope.querySelectorAll(s)]
const root = document.documentElement,
  data = JSON.parse($('#data').textContent)
let page = data.id
const ar = () => root.lang === 'ar',
  t = (en, arabic) => (ar() ? arabic : en)
const local = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem('nar-portfolio-' + k)
    localStorage.setItem('nar-portfolio-' + k, v)
  } catch {}
}
const saved = (k) => local(k) === 'true'
function apply() {
  for (const input of all('[data-pref]')) {
    const k = input.dataset.pref
    if (k === 'volume') input.value = local(k) ?? 30
    else {
      input.checked = saved(k)
      root.classList.toggle(k, input.checked)
    }
  }
}
const reduce = matchMedia('(prefers-reduced-motion:reduce)')
const motion = () => !reduce.matches && !root.matches('.lite,.quiet')
const effects = () => motion() && !root.matches('.still')
let audio
function clickSound() {
  if (!saved('fx') || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    const o = audio.createOscillator(),
      g = audio.createGain()
    o.type = 'sine'
    o.frequency.value = 540
    g.gain.value = Number(local('volume') ?? 30) * 0.00075
    g.gain.linearRampToValueAtTime(0, audio.currentTime + 0.065)
    o.connect(g).connect(audio.destination)
    o.start()
    o.stop(audio.currentTime + 0.07)
  } catch {}
}
function element(tag, text, cl) {
  const e = document.createElement(tag)
  if (text !== undefined) e.textContent = text
  if (cl) e.className = cl
  return e
}
let noticeTimer
function notify(text) {
  $('#notice').textContent = text
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 2400)
}
async function copy(user) {
  try {
    await navigator.clipboard.writeText(user)
    notify(t('Copied · ', 'تم النسخ · ') + user)
  } catch {
    prompt(t('Copy username', 'انسخ اسم المستخدم'), user)
  }
}
function closeDialog() {
  $('dialog[open]')?.close()
}
function show(id) {
  closeDialog()
  const d = $('#' + id)
  d.showModal()
  if (id === 'search') {
    $('#query').value = ''
    results()
    $('#query').focus()
  }
  if (id === 'player') window.music?.open()
}
document.addEventListener(
  'close',
  (e) => {
    if (e.target.id === 'media') $('#viewer').replaceChildren()
  },
  true,
)
function media(a) {
  const isFilm = a.hasAttribute('data-film'),
    item = element(isFilm ? 'video' : 'img')
  if (isFilm) {
    item.controls = true
    item.playsInline = true
    item.poster = a.querySelector('img').src
  } else item.alt = $('img', a).alt
  item.onerror = () =>
    $('#viewer').replaceChildren(
      element('p', t('Media unavailable.', 'تعذّر عرض الوسائط.')),
    )
  item.src = a.href
  $('#viewer').replaceChildren(item)
  show('media')
  if (isFilm) item.play().catch(() => {})
}
const filename = (id, arabic = ar()) => (arabic ? 'ar-' : '') + id + '.html'
let pending, transition
async function navigate(url, push = true) {
  pending?.abort()
  transition?.skipTransition()
  const task = (pending = new AbortController())
  closeDialog()
  try {
    const response = await fetch(url, {
      signal: AbortSignal.any([task.signal, AbortSignal.timeout(8500)]),
    })
    if (!response.ok) throw Error()
    const doc = new DOMParser().parseFromString(
      await response.text(),
      'text/html',
    )
    const next = JSON.parse($('#data', doc).textContent)
    if (task !== pending || !(next.id in data.titles)) return
    const change = () => {
      if (task !== pending) return
      const changed = root.lang !== doc.documentElement.lang
      if (push) history.pushState(null, '', url)
      page = next.id
      root.lang = doc.documentElement.lang
      root.dir = doc.documentElement.dir
      if (changed) {
        local('language', root.lang)
        const translated = all('#player > *', doc)
        all('#player > *').forEach((node, i) => {
          if (node.id !== 'embed') node.replaceWith(translated[i])
        })
        window.music?.open(false)
      }
      document.title = doc.title
      for (const e of all(
        'meta[name=description],meta[property],link[rel=canonical],link[rel=alternate]',
      )) {
        const attr = ['name', 'property', 'hreflang', 'rel'].find((a) =>
          e.hasAttribute(a),
        )
        const replacement = $(
          e.tagName + '[' + attr + '="' + e.getAttribute(attr) + '"]',
          doc,
        )
        if (replacement) e.replaceWith(replacement)
      }
      $('#site').replaceWith($('#site', doc))
      mount()
      $('#main').focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
      fragment()
    }
    if (motion() && document.startViewTransition) {
      transition = document.startViewTransition(change)
      await transition.updateCallbackDone
    } else change()
  } catch {
    if (task === pending) location.assign(url)
  }
}
function fragment() {
  const hash = location.hash.slice(1)
  if (hash === 'search') show('search')
  else if (hash === 'music') show('player')
  else if (hash === 'interests') navigate(filename('about'))
  else if (hash === 'home' && page !== 'index') navigate(filename('index'))
  else if (Object.hasOwn(data.titles, hash) && hash !== page)
    navigate(filename(hash))
  else if (hash === 'featured' || hash === 'main')
    $('#' + hash)?.scrollIntoView()
}
window.addEventListener('popstate', () => {
  const dest = location.pathname.split('/').pop() || 'index.html'
  if (dest === filename(page)) {
    pending?.abort()
    pending = null
    transition?.skipTransition()
    closeDialog()
    fragment()
  } else navigate(location.href, false)
})
const fold = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u064b-\u065f]/g, '')
    .replace(/[أإآ]/g, 'ا')
// Accept a single insertion, deletion or substitution in a word of four or more letters.
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0,
    j = 0,
    misses = 0
  while (i < a.length || j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
      continue
    }
    if (++misses > 1) return false
    if (a.length >= b.length) i++
    if (a.length <= b.length) j++
  }
  return true
}
function results() {
  const query = $('#query').value.trim(),
    q = fold(query),
    box = $('#results')
  box.replaceChildren()
  function add(name, keywords, target, category) {
    if (
      !fold(name + ' ' + keywords).includes(q) &&
      !fold(name)
        .split(' ')
        .some((word) => near(q, word))
    )
      return
    const a = element(target.startsWith('!') ? 'button' : 'a')
    if (target.startsWith('!')) a.dataset.do = target.slice(1)
    else a.href = target
    const title = element('span'),
      start = fold(name).indexOf(q)
    if (q && start >= 0)
      title.append(
        name.slice(0, start),
        element('mark', name.slice(start, start + q.length)),
        name.slice(start + q.length),
      )
    else title.textContent = name
    a.append(title, element('small', category))
    box.append(a)
  }
  for (const [k, pair] of Object.entries(data.titles)) {
    const p = data.projects.find((p) => p.id === k)
    add(
      t(...pair),
      pair.join(' ') +
        ' ' +
        (p
          ? p.tech + ' ' + p.summary.join(' ')
          : k === 'courses'
            ? 'Power BI'
            : k === 'gaming'
              ? 'Steam ستيم'
              : k === 'about'
                ? 'Ahmad أحمد AI Marketing تسويق'
                : ''),
      filename(k),
      p ? t('Project', 'مشروع') : t('Page', 'صفحة'),
    )
  }
  for (const [a, en, arabic] of [
    ['player', 'Open music', 'الموسيقى'],
    ['settings', 'Settings', 'الإعدادات'],
    ['copy', 'Copy Discord · 8pog', 'نسخ ديسكورد · 8pog'],
    ['switch', 'Change language', 'تغيير اللغة'],
    ['quiet', 'Reduce motion', 'تقليل الحركة'],
    ['fx', 'Toggle sounds', 'تبديل المؤثرات الصوتية'],
    ['top', 'Back to top', 'العودة للأعلى'],
  ])
    add(t(en, arabic), en + arabic, '!' + a, t('Command', 'أمر'))
  for (const [n, user, url] of data.socials)
    if (url) add(n === 'Github' ? 'GitHub' : n, user, url, user)
  add(t('Visit library', 'زيارة المكتبة'), 'GitHub', data.projects[0].url, '↗')
  data.tracks.forEach(([song, artist], i) =>
    add(song, artist, '!song' + i, artist),
  )
  if (q === 'nar!') add('MAKE IT NAR.', 'nar!', '!secret', '✦')
  if (!box.childElementCount)
    box.append(
      element(
        'p',
        t('No results. Try a shorter phrase.', 'لا توجد نتائج. جرّب كلمة أقصر.'),
      ),
    )
}
function filter() {
  const q = fold($('#filter').value.trim()),
    kind = $('[data-kind][aria-pressed=true]').dataset.kind
  all('.cards .card').forEach((c, i) => {
    const p = data.projects[i]
    c.hidden = !!(
      (kind && t(...p.kind) !== kind) ||
      !fold([p.name, p.tech, ...p.summary].join(' ')).includes(q)
    )
  })
  $('#empty').hidden = !!$('.card:not([hidden])')
}
document.addEventListener('input', ({ target: e }) => {
  if (e.id === 'query') results()
  if (e.id === 'filter') filter()
  if (e.dataset.pref) {
    local(e.dataset.pref, e.type === 'range' ? e.value : e.checked)
    apply()
  }
})
document.addEventListener('keydown', (e) => {
  if ($('#intro').open) {
    e.preventDefault()
    closeDialog()
    return
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault()
    show('search')
    return
  }
  if (!$('#search').open) return
  const items = all('#results :is(a,button)'),
    i = items.indexOf(document.activeElement)
  if (!items.length) return
  if (e.key === 'Enter' && i === -1 && e.target.id === 'query') {
    e.preventDefault()
    items[0].click()
  }
  if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
    e.preventDefault()
    items[
      e.key === 'ArrowDown'
        ? (i + 1) % items.length
        : i < 1
          ? items.length - 1
          : i - 1
    ].focus()
  }
})
document.addEventListener('click', (e) => {
  if (e.target.matches('dialog')) {
    const r = e.target.getBoundingClientRect()
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      e.target.close()
  }
  const a = e.target.closest('a,button')
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return
  clickSound()
  if (a.matches('[data-film],[data-expand]')) {
    e.preventDefault()
    media(a)
    return
  }
  if (a.hasAttribute('href')) {
    const url = new URL(a.href)
    if (a.classList.contains('language')) local('language', a.lang)
    if (
      location.protocol !== 'file:' &&
      url.origin === location.origin &&
      url.pathname.endsWith('.html') &&
      !url.hash
    ) {
      e.preventDefault()
      navigate(a.href)
    }
    return
  }
  if (a.hasAttribute('data-kind')) {
    for (const b of all('[data-kind]')) b.setAttribute('aria-pressed', b === a)
    filter()
    return
  }
  const cmd = a.dataset.do
  if (!cmd) return
  if (['menu', 'player', 'settings', 'search'].includes(cmd)) return show(cmd)
  if (cmd === 'close') return closeDialog()
  if (cmd === 'reset') {
    for (const k of Object.keys(data.preferences)) local(k, false)
    local('volume', 30)
    local('language', 'en')
    apply()
    return
  }
  if (a.closest('#results')) closeDialog()
  if (cmd === 'copy') copy(a.dataset.user || '8pog')
  if (cmd === 'switch') $('.language').click()
  if (cmd === 'top') $('#main').scrollIntoView()
  if (cmd === 'fx' || cmd === 'quiet') {
    local(cmd, !saved(cmd))
    apply()
    notify(
      $('#settings [data-pref="' + cmd + '"]').parentElement.textContent +
        ' · ' +
        (saved(cmd) ? t('On', 'مفعّل') : t('Off', 'متوقف')),
    )
  }
  if (cmd.startsWith('song')) {
    show('player')
    window.music.select(Number(cmd.slice(4)))
  }
  if (cmd === 'listen') window.music.listen()
  if (cmd === 'secret' && motion())
    $('.logo').animate(
      [{ transform: 'rotateX(0)' }, { transform: 'rotateX(360deg)' }],
      800,
    )
})
let request, cache
async function repos() {
  const box = $('#github')
  if (!box) return
  try {
    cache ??= JSON.parse(local('repos') || 'null')
  } catch {}
  const paint = (stale = false) => {
    if (!Array.isArray(cache?.rows) || !cache.rows.length) {
      box.textContent = t(
        'GitHub data unavailable.',
        'بيانات GitHub غير متاحة.',
      )
      return
    }
    box.replaceChildren(
      element(
        'small',
        (stale ? t('Saved copy · ', 'نسخة محفوظة · ') : '') +
          new Date(cache.time).toLocaleString(root.lang),
      ),
    )
    for (const r of cache.rows) {
      if (
        !r ||
        typeof r.name !== 'string' || r.name.toLowerCase()==='nar-portfolio' ||
        !/^[a-z0-9][\w.-]*$/i.test(r.name)
      )
        continue
      const a = element('a', r.name)
      a.href = 'https://github.com/8pog/' + r.name
      a.append(
        element(
          'small',
          [r.language, '★ ' + r.stars, '⑂ ' + r.forks]
            .filter(Boolean)
            .join(' · '),
        ),
      )
      box.append(a)
    }
  }
  if (cache?.time && Date.now() - cache.time < 3600000) {
    paint()
    return
  }
  if (cache) paint(true)
  else box.textContent = t('Loading repositories…', 'جارٍ تحميل المستودعات…')
  const task = (request = new AbortController())
  for (let n = 0; n < 2 && !task.signal.aborted; n++) {
    try {
      const res = await fetch(
        'https://api.github.com/users/8pog/repos?per_page=100&sort=pushed',
        { signal: AbortSignal.any([task.signal, AbortSignal.timeout(5500)]) },
      )
      if (res.status === 403 || res.status === 429) break
      if (!res.ok) throw Error()
      const rows = (await res.json())
        .filter(
          (x) =>
            x.owner?.login === '8pog' &&
            typeof x.name === 'string' &&
            x.language,
        )
        .map((x) => ({
          name: x.name,
          language: x.language,
          stars: x.stargazers_count,
          forks: x.forks_count,
        }))
      if (!rows.length || task.signal.aborted) break
      cache = { time: Date.now(), rows }
      local('repos', JSON.stringify(cache))
      paint()
      return
    } catch {
      if (!n) await new Promise((r) => setTimeout(r, 700))
    }
  }
  if (!task.signal.aborted) paint(true)
}
let observer,
  visible = true
function pause() {
  root.classList.toggle('paused', document.hidden || !visible)
}
document.addEventListener('visibilitychange', pause)
let frame
function progress() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    $('#progress').style.transform =
      'scaleX(' + scrollY / Math.max(1, root.scrollHeight - innerHeight) + ')'
  })
}
window.addEventListener('scroll', progress, { passive: true })
let steamRequest, steamCache
async function refreshSteam() {
  steamRequest?.abort()
  const hero = $('.steam')
  if (!hero) return
  const status = $('.inner .lead')
  const task = (steamRequest = new AbortController())
  const paths = ['badges', 'awards', 'myworkshopfiles', 'images', 'screenshots']
  const valid = (n) => Number.isSafeInteger(n) && n >= 0 && n < 1000000000
  const showSnapshot = (snapshot, backup = false) => {
    if (!snapshot || task.signal.aborted || !hero.isConnected) return false
    const timestamp = Date.parse(snapshot.updated)
    if (!Number.isFinite(timestamp) || timestamp > Date.now() + 600000)
      return false
    if (snapshot.hidden === true) {
      status.textContent = t('Stats are private.', 'الإحصاءات خاصة.')
      hero.nextElementSibling.hidden = true
      $('b', hero).hidden = true
      return true
    }
    if (
      !valid(snapshot.level) ||
      !paths.every((k) => valid(snapshot.counts?.[k]))
    )
      return false
    const date = new Date(timestamp).toLocaleString(root.lang, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })
    status.textContent =
      (backup || Date.now() - timestamp > 43200000
        ? t('Saved Steam stats · ', 'نسخة محفوظة من ستيم · ')
        : t('Steam stats updated · ', 'آخر تحديث من ستيم · ')) + date
    $('b', hero).textContent = t('Level ', 'المستوى ') + snapshot.level
    for (const path of paths) {
      const link = $('.steam + .links a[href$="/' + path + '/"]')
      if (link?.firstChild?.nodeType === 3)
        link.firstChild.data = link.firstChild.data.replace(
          /^[\d,]+/,
          String(snapshot.counts[path]),
        )
    }
    return true
  }
  if (
    steamCache &&
    Date.now() - steamCache.at < 600000 &&
    showSnapshot(steamCache.value)
  )
    return
  const get = async (url) => {
    const response = await fetch(url, {
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      signal: AbortSignal.any([task.signal, AbortSignal.timeout(5000)]),
    })
    if (!response.ok) throw Error('No Steam snapshot')
    return response.json()
  }
  try {
    const value = await get(
      'https://raw.githubusercontent.com/8pog/nar-portfolio/steam-data/steam.json',
    )
    if (showSnapshot(value)) {
      steamCache = { value, at: Date.now() }
      local('steam', JSON.stringify(value))
      return
    }
  } catch {}
  if (task.signal.aborted) return
  try {
    if (showSnapshot(JSON.parse(local('steam')), true)) return
  } catch {}
  try {
    showSnapshot(await get('steam.json'), true)
  } catch {}
}


let visitsTimer,visitsInflight=false, counted=false, visitsImage, visitsKey=''
function updateVisits(refresh=false){
 clearTimeout(visitsTimer)
 const spots=[...document.querySelectorAll('[data-visits]')]
 if(!spots.length||document.hidden||document.prerendering)return
 const arabic=document.documentElement.lang==='ar'
 const key='8pog.nar-portfolio.nar.best'
 const msg=arabic?'زيارات':'Visits'
 const draw=()=>{
   for(const spot of document.querySelectorAll('[data-visits]')){
     const img=visitsImage
     img.alt=arabic?'إجمالي زيارات الموقع':'Total site visits'
     spot.title=arabic?'زيارات الموقع · مرة لكل تبويب':'Site visits · once per tab'
     spot.replaceChildren(img)
   }
 }
 if(visitsImage&&visitsKey===msg&&!refresh){draw();visitsTimer=setTimeout(()=>updateVisits(true),60000);return}
 if(visitsInflight)return
 let prior=counted
 try{prior=prior||sessionStorage.getItem(key)==='1'}catch{}
 const url=new URL('https://laobi.icu/badge')
 url.search=new URLSearchParams({page_id:key,left_text:msg,left_color:'#1d1d1d',right_color:'#b44300',height:'24',format:'false',radius:'8',t:String(Date.now())})
 if(prior||location.hostname!=='nar.best')url.searchParams.set('query_only','true')
 visitsInflight=true
 counted=true
 try{sessionStorage.setItem(key,'1')}catch{}
 const image=new Image()
 image.referrerPolicy='no-referrer'
 image.onload=()=>{
   visitsInflight=false
   if(image.naturalHeight!==24){image.onerror();return}
   visitsImage=image
   visitsKey=msg
   updateVisits()
 }
 image.onerror=()=>{
   visitsInflight=false
   if(!visitsImage)for(const spot of document.querySelectorAll('[data-visits]'))spot.textContent=location.hostname==='nar.best'?(arabic?'الزيارات غير متاحة':'Visits unavailable'):(arabic?'الزيارات  —':'Visits  —')
   visitsTimer=setTimeout(()=>updateVisits(true),60000)
 }
 image.src=url.href
}
document.addEventListener('visibilitychange',()=>updateVisits(true))
document.addEventListener('prerenderingchange',()=>updateVisits())

function mount() {
  updateVisits()
  request?.abort()
  observer?.disconnect()
  visible = true
  pause()
  apply()
  progress()
  $('#year').textContent = new Date().getFullYear()
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (target.matches('.hero')) {
          visible = isIntersecting
          pause()
        } else if (isIntersecting) {
          target.classList.add('show')
          observer.unobserve(target)
        }
      }),
    )
    all('.hero,.section,.card,article').forEach((el) => observer.observe(el))
  }
  const scene = $('.scene')
  if (scene) {
    for (let i = 0; i < (innerWidth < 700 ? 6 : 16); i++) {
      const spark = element('i', undefined, 'spark')
      spark.style.cssText = `left:${35 + Math.random() * 64}%;top:${55 + Math.random() * 42}%;animation-delay:-${Math.random() * 6}s`
      scene.append(spark)
    }
    $('.hero').onpointermove = (e) => {
      if (!effects() || e.pointerType !== 'mouse') return
      scene.style.setProperty('--x', (e.clientX / innerWidth - 0.5) * 9 + 'px')
      scene.style.setProperty('--y', (e.clientY / innerHeight - 0.5) * 7 + 'px')
      scene.style.setProperty('--mx', e.clientX + 'px')
      scene.style.setProperty(
        '--my',
        e.clientY + scrollY - $('header').offsetHeight + 'px',
      )
    }
  }
  refreshSteam()
  window.music?.refresh()
  repos()
}
root.classList.add('ready')
mount()
document.addEventListener(
  'error',
  (e) => {
    const img = e.target
    if (
      img instanceof HTMLImageElement &&
      img.id !== 'album' &&
      !img.dataset.fallback
    ) {
      img.dataset.fallback = 'true'
      if (img.closest('picture'))
        img.closest('picture').querySelector('source')?.remove()
      img.src = img.closest('.scene')
        ? 'assets/nar-poster.jpg'
        : 'assets/icon.png'
    }
  },
  true,
)
for (const img of all('#site img[src]')) {
  if (img.complete && !img.naturalWidth) img.dispatchEvent(new Event('error'))
}
const initial = location.pathname.split('/').pop()
if (
  local('language') === 'ar' &&
  !ar() &&
  (!initial || initial === 'index.html') &&
  !location.hash
)
  location.replace('ar-index.html')
else if (location.hash) fragment()
else if (page === 'index' && motion() && !saved('skip')) {
  try {
    if (!sessionStorage.getItem('nar-intro')) {
      sessionStorage.setItem('nar-intro', '1')
      $('#intro').showModal()
      setTimeout(() => $('#intro').close(), 930)
    }
  } catch {}
}
