'use strict'
;(() => {
  const songs = data.tracks
  let index = Math.max(
    0,
    songs.findIndex((x) => x[2] === local('track')),
  )
  let playWhenReady = false,
    api,
    controller,
    ready = false,
    playing = false,
    position = 0,
    duration = 0,
    sequence = 0,
    timeout,
    waiting = false
  const status = (message) => ($('#status').textContent = message)
  function refresh() {
    const [title, artist, id, cover] = songs[index]
    for (const e of all('[data-song]')) e.textContent = title
    for (const e of all('[data-artist]')) e.textContent = artist
    const action = $('[data-listen]')
    if(action) action.textContent = playing ? t('Pause','إيقاف مؤقت') : t('Play','تشغيل')
    $('#source').href = 'https://open.spotify.com/track/' + id
    if ($('#player').open && $('#album').getAttribute('src') !== cover) {
      const img = $('#album')
      img.onerror = () => {
        img.onerror = null
        img.src = 'assets/icon.png'
      }
      img.src = cover
    }
    all('[data-track]').forEach((a, i) =>
      i === index
        ? a.setAttribute('aria-current', 'true')
        : a.removeAttribute('aria-current'),
    )
    root.classList.toggle('playing', playing)
    for (const e of all('.disc,[data-do=toggle]')) {
      const svg = new DOMParser().parseFromString(
        playing ? data.pause : data.play,
        'image/svg+xml',
      ).documentElement
      e.replaceChildren(document.importNode(svg, true))
    }
    for (const e of all('[data-do=stop],[data-do=back],[data-do=forward]'))
      e.disabled = !ready
    $('[data-do=toggle]').disabled = waiting
  }
  function load() {
    if (api) return api
    api = new Promise((resolve, reject) => {
      window.onSpotifyIframeApiReady = resolve
      const script = element('script')
      script.src = 'https://open.spotify.com/embed/iframe-api/v1'
      script.onerror = () => {
        script.remove()
        api = null
        reject()
      }
      document.head.append(script)
    })
    return api
  }
  function fail(token) {
    if (token !== sequence) return
    clearTimeout(timeout)
    sequence++
    playWhenReady = waiting = playing = ready = false
    controller?.destroy()
    controller = null
    $('#embed').replaceChildren()
    status(
      t(
        'Spotify unavailable. Retry or open the track directly below.',
        'تعذر تحميل سبوتيفاي. أعد المحاولة أو افتح الأغنية من الرابط أدناه.',
      ),
    )
    refresh()
  }
  async function mount(auto = false) {
    const token = ++sequence
    clearTimeout(timeout)
    controller?.destroy()
    controller = null
    playing = ready = false
    waiting = true
    position = duration = 0
    status(t('Loading Spotify…', 'جارٍ تحميل سبوتيفاي…'))
    refresh()
    const host = element('div')
    $('#embed').replaceChildren(host)
    timeout = setTimeout(() => fail(token), 14000)
    try {
      const sdk = await load()
      if (token !== sequence) return
      sdk.createController(
        host,
        {
          uri: 'spotify:track:' + songs[index][2],
          width: '100%',
          height: 152,
          theme: 'dark',
        },
        (c) => {
          if (token !== sequence) {
            c.destroy()
            return
          }
          controller = c
          c.addListener('ready', () => {
            if (token !== sequence) return
            clearTimeout(timeout)
            waiting = false
            ready = true
            status('')
            refresh()
            if (auto || playWhenReady) c.play()
            playWhenReady = false
          })
          c.addListener('error', () => fail(token))
          c.addListener('playback_update', ({ data: d }) => {
            if (token !== sequence || !d) return
            position = d.position / 1000 || 0
            duration = d.duration / 1000 || 0
            if (playing !== !d.isPaused) {
              playing = !d.isPaused
              refresh()
            }
          })
        },
      )
    } catch {
      fail(token)
    }
  }
  function select(i) {
    playWhenReady = false
    index = (i + songs.length) % songs.length
    local('track', songs[index][2])
    mount()
  }
  window.music = {
    refresh,
    select,
    listen() {
      if (ready) {
        controller.togglePlay()
        return
      }
      show('player')
      if (waiting) playWhenReady = true
    },
    open(start = true) {
      refresh()
      if (start && !waiting && !ready) mount()
    },
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('button')
    if (!a) return
    if (a.dataset.track !== undefined) {
      select(Number(a.dataset.track))
      return
    }
    const cmd = a.dataset.do
    if (cmd === 'next' || cmd === 'prev')
      select(index + (cmd === 'next' ? 1 : -1))
    if (cmd === 'toggle' && !ready && !waiting) mount(true)
    else if (ready) {
      if (cmd === 'toggle') controller.togglePlay()
      if (cmd === 'stop') {
        controller.pause()
        controller.seek(0)
      }
      if (cmd === 'back' || cmd === 'forward')
        controller.seek(
          Math.floor(
            Math.max(
              0,
              Math.min(
                duration || position + 10,
                position + (cmd === 'back' ? -10 : 10),
              ),
            ),
          ),
        )
    }
  })
  refresh()
})()

