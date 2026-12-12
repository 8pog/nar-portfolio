import profile from './profile.json' with { type: 'json' }
import bio from './bio.json' with { type: 'json' }
import icons from './icons.json' with { type: 'json' }
import tracks from './music.json' with { type: 'json' }
const { projects, socials, playlist, updated, steam } = profile
export const titles = {
  index: ['Home', 'الرئيسية'],
  about: ['About', 'عني'],
  projects: ['Projects', 'المشاريع'],
  gaming: ['Gaming', 'الألعاب'],
  contact: ['Contact', 'تواصل'],
  tools: ['My tools', 'أدواتي'],
  courses: ['Courses', 'الدورات'],
  hardware: ['Hardware', 'الأجهزة'],
  photography: ['Photography', 'التصوير'],
  changelog: ['Changelog', 'سجل التحديثات'],
  ...Object.fromEntries(projects.map((p) => [p.id, [p.name, p.name]])),
}
export const file = (id, ar) => (ar ? 'ar-' : '') + id + '.html'
const icon = (n) => icons[n].replace('<svg', '<svg aria-hidden="true"')
export function render(id, ar) {
  const t = (en, arabic) => (ar ? arabic : en),
    tr = (a) => t(...a),
    href = (k) => file(k, ar),
    date = (v) =>
      new Date(v + 'T12:00:00Z').toLocaleDateString(t('en', 'ar'), {
        dateStyle: 'medium',
        timeZone: 'UTC',
      })
  const label = (k) => tr(titles[k]),
    link = (k, content = label(k), cl = '') =>
      `<a class="${cl}" href="${href(k)}" ${id === k ? 'aria-current="page"' : ''}>${content}</a>`
  const external = (url, content, cl = '') =>
    `<a class="${cl}" href="${url}" target="_blank" rel="noopener noreferrer">${content}</a>`
  const button = (action, title, n, cl = '') =>
    `<button data-do="${action}" title="${title}" aria-label="${title}" class="js ${cl}">${icon(n)}</button>`
  const arrow = icon('arrow-up-right'),
    logo = link(
      'index',
      '<img src="assets/logo.png" alt="NAR" width="96" height="28">',
      'logo',
    )
  const music = t('Music', 'الموسيقى'),
    settings = t('Settings', 'الإعدادات'),
    search = t('Search', 'البحث'),
    close = button('close', t('Close', 'إغلاق'), 'x', 'circle')
  const pages = Object.keys(titles).slice(0, 10),
    nav = pages
      .slice(0, 5)
      .map((k) => link(k))
      .join('')
  const language = `<a class="language" href="${file(id, !ar)}" lang="${t('ar', 'en')}" aria-label="${t('AR · العربية', 'EN · English')}">${icon('globe')} ${t('AR', 'EN')}</a>`
  const header = `<a href="#main" class="skip">${t('Skip to content', 'انتقل للمحتوى')}</a><header><div class="wrap bar">${logo}<nav>${nav}</nav><div class="actions">${button('search', search, 'search')}${button('player', music, 'audio-lines', 'sound')}${language}${button('menu', t('Menu', 'القائمة'), 'menu', 'circle')}</div></div><i id="progress"></i></header>`
  const socialName = (n) => (n === 'Github' ? 'GitHub' : n)
  const socialsBar = `<div class="socials">${socials.map(([n, u, url]) => (url ? external(url, icon(n) + '<span class="sr">' + socialName(n) + '</span>') : button('copy', 'Discord · ' + u, 'Discord'))).join('')}</div>`
  const cards = (ps) =>
    `<div class="cards">${ps.map((p) => link(p.id, `<div class="art ${p.id}"><img loading="lazy" alt="" src="assets/${p.id === 'portfolio' ? 'eclipse' : p.id}.webp"></div><div class="row"><h3 dir="auto">${p.name}</h3>${arrow}</div><p>${tr(p.summary)}</p>`, 'card')).join('')}</div>`
  const list = (items, imgs = []) =>
    items
      .map(
        ([a, b], i) =>
          `<article>${imgs[i] ? `<img alt="" loading="lazy" width="160" height="160" src="assets/${imgs[i]}.webp">` : ''}<div><h2>${tr(a)}</h2><p>${tr(b)}</p></div></article>`,
      )
      .join('')
  const more = (k, text = label(k)) => link(k, text + arrow, 'btn')
  const movie = `<a class="movie" data-film href="assets/nar-motion.mp4"><img src="assets/nar-poster.jpg" loading="lazy" alt=""><span>${icon('play')} ${t('Play NAR motion', 'شاهد فيديو نار')}</span></a>`
  const showcase = `<a class="movie premiere" id="showcase" data-film href="nar-showcase.mp4"><img src="nar-showcase.jpg" loading="lazy" alt=""><span>${icon('play')} ${t('Watch showcase', 'شاهد الاستعراض')} · <bdi>1:54</bdi></span></a>`
  const mini = `<button data-do="listen" class="js mini" ><span class="sr" data-listen></span><span class="disc">${icon('play')}</span><span dir="ltr"><b data-song>505</b><small data-artist>Arctic Monkeys</small></span><span class="wave" aria-hidden="true">${[9, 16, 7, 21, 27, 13, 20, 10, 24, 16, 7, 13, 5].map((h) => `<i style="height:${h}px"></i>`).join('')}</span></button>`
  const home = `<section class="hero"><div class="scene"><picture><source media="(max-width:700px)" srcset="assets/mobile.webp"><img src="assets/eclipse.webp" width="1672" height="940" fetchpriority="high" alt=""></picture></div>
<div class="wrap stage"><div class="copy"><div class="eyebrow">${t('Welcome to my world', 'أهلًا بك في عالمي')}</div>
<h1 dir="ltr" aria-label="ABU NAR"><span>ABU</span> <em>NAR</em></h1>
<p>${t('I’m Ahmad, a developer and digital creator exploring technology, marketing and photography.', 'أنا أحمد، مطوّر وصانع محتوى أستكشف التقنية والتسويق والتصوير.')}</p>
<div class="buttons">${link('projects', t('Explore projects', 'استكشف المشاريع') + arrow, 'btn primary')}${link('about', icon('user-round') + t('About me', 'تعرّف عليّ'), 'btn')}</div><div class="network-row">${socialsBar}<span class="visits" data-visits></span></div></div>
<div class="dock"><a href="#featured" class="scroll"><span>${icon('arrow-down')}</span>${t('Scroll to explore', 'مرّر للاستكشاف')}</a>${mini}</div></div></section>
<section class="wrap section" id="featured"><div class="eyebrow">01 / ${label('projects')}</div><div class="row"><h2>${t('Selected work', 'أعمال مختارة')}</h2>${more('projects', t('All projects', 'كل المشاريع'))}</div>${cards(projects.slice(0, 2))}</section>
<section class="wrap section split"><div><div class="eyebrow">02 / ${date(updated)}</div><h2>${t('What I’m doing now', 'ما أعمل عليه الآن')}</h2><p>${tr(profile.now)}</p>${more('about', t('My story', 'قصتي'))}</div>${showcase}</section>
<div class="wrap links">${['tools', 'photography', 'gaming', 'changelog'].map((k) => link(k, label(k) + arrow)).join('')}</div>`
  const project = projects.find((p) => p.id === id)
  const github =
    '<div id="github" aria-live="polite"></div>' +
    external('https://github.com/8pog', 'GitHub · 8pog ' + arrow, 'btn')
  const filters = `<div class="js filters"><input id="filter" type="search" aria-label="${search}" placeholder="${t('Find a project', 'ابحث عن مشروع')}">${['', ...new Set(projects.map((p) => tr(p.kind)))].map((v) => `<button class="btn" data-kind="${v}" aria-pressed="${!v}">${v || t('All', 'الكل')}</button>`).join('')}</div><p id="empty" hidden>${t('No matching projects.', 'لا توجد مشاريع مطابقة.')}</p>`
  const details = (p) =>
    `<div class="split"><div><bdi>${p.tech}</bdi><p>${tr(p.detail)}</p><small>${t('Updated', 'آخر تحديث')} · ${date(p.date)}</small><div class="buttons">${p.url ? external(p.url, t('Visit library', 'افتح المكتبة') + arrow, 'btn primary') : ''}${p.release ? external('https://github.com/8pog/' + p.repo + '/releases/tag/' + p.release, t('Release', 'الإصدار') + ' ' + p.release + arrow, 'btn primary') : ''}${external('https://github.com/8pog/' + p.repo, 'GitHub' + arrow, 'btn')}</div></div><a data-expand href="assets/${p.id === 'portfolio' ? 'eclipse' : p.id}.webp"><img class="preview" src="assets/${p.id === 'portfolio' ? 'eclipse' : p.id}.webp" alt="${p.name}"></a></div>${p.id === 'hub' ? list(bio.tools) : ''}<br>${more('projects')}`
  const steamURL = socials[4][2]
  const gaming = `<div class="steam"><img src="assets/steam.jpg" width="120" height="120" alt=""><h2 dir="ltr">! ナル</h2><b>${t('Level', 'المستوى')} 20</b><p>${t('The Lone Swordsman — A quiet blade beneath a moonless sky. Where the embers fade, I remain.', 'السيّاف الوحيد — نصلٌ صامت تحت سماءٍ بلا قمر. حيث يخبو الجمر، أبقى.')}</p>${external(steamURL, t('Steam profile', 'حساب ستيم') + arrow, 'btn primary')}</div><div class="links">${steam.map(([v, path, en, arabic]) => external(steamURL + path + '/', v + ' ' + t(en, arabic) + arrow)).join('')}${external(steamURL + 'gamecards/1836120', 'Ruthless · 400 XP' + arrow)}</div><p>${t('Archive · 6,342 hours played as recorded on the previous site.','الأرشيف · 6,342 ساعة لعب بحسب الموقع السابق.')}</p>`
  const contact = socials
    .map(
      ([n, user, url]) =>
        `<div class="account">${icon(n)}<div><b>${socialName(n)}</b> <bdi>${user}</bdi></div>${button('copy', t('Copy', 'نسخ') + ' ' + user, 'copy').replace('data-do', `data-user="${user}" data-do`)}${url ? external(url, arrow + '<span class="sr">' + socialName(n) + '</span>') : ''}</div>`,
    )
    .join('')
  let [heading, desc, content] = project
    ? [project.name, tr(project.summary), details(project)]
    : {
        index: [
          'ABU NAR',
          t(
            'Ahmad’s personal site for development, marketing, photography and gaming.',
            'موقع أحمد الشخصي للتطوير والتسويق والتصوير والألعاب.',
          ),
          home,
        ],
        about: [
          t('Hi, I’m Ahmad', 'أهلًا، أنا أحمد'),
          tr(bio.intro),
          movie +
            list(bio.interests) +
            more('courses') +
            ' ' +
            more('hardware'),
        ],
        projects: [
          label('projects'),
          t(
            'From my bookmark library to tools I built for Windows.',
            'من مكتبتي للمشاريع المفتوحة إلى أدوات طوّرتها لويندوز.',
          ),
          filters + cards(projects) + '<h2>GitHub</h2>' + github,
        ],
        gaming: [
          t('Gaming', 'الألعاب'),
          t(
            'Steam profile snapshot from my previous site, archived December 11, 2026.',
            'لقطة لحسابي على ستيم من موقعي السابق، مؤرشفة في 11 ديسمبر 2026.',
          ),
          gaming,
        ],
        contact: [
          t('Connect with NAR', 'تواصل مع نار'),
          t(
            'For project ideas or questions, reach me on Instagram, X or Discord.',
            'لفكرة مشروع أو استفسار، راسلني على إنستغرام أو إكس أو ديسكورد.',
          ),
          contact,
        ],
        tools: [
          label('tools'),
          tr(projects[1].summary),
          cards([projects[1]]) + list(bio.tools),
        ],
        courses: [
          label('courses'),
          t(
            'What I’ve studied in data and marketing.',
            'ما تعلّمته في البيانات والتسويق.',
          ),
          list(bio.courses, ['bi', 'marketing']),
        ],
        hardware: [
          label('hardware'),
          tr(bio.interests[1][1]),
          list(bio.hardware, ['pc', 'fan']),
        ],
        photography: [
          label('photography'),
          tr(bio.interests[2][1]),
          more('about') + ' ' + more('contact'),
        ],
        changelog: [
          label('changelog'),
          date(updated),
          list([
            [
              ['ABU NAR', 'ABU NAR'],
              [
                'Preview · Bilingual static pages, lighter mobile artwork, search, saved preferences and on-demand Spotify playback.',
                'نسخة معاينة · صفحات ثابتة بلغتين، غلاف أخف للهاتف، بحث، تفضيلات محفوظة وتشغيل سبوتيفاي عند الطلب.',
              ],
            ],
          ]),
        ],
      }[id]
  const main = `<main id="main" tabindex="-1">${id === 'index' ? home : `<section class="wrap inner"><div class="eyebrow">NAR / ${label(id)}</div><h1>${heading}</h1><p class="lead">${desc}</p>${content}</section>`}</main>`
  const footer = `<footer><div class="wrap"><div class="row">${logo}<div class="network-row">${socialsBar}${id==="index"?"":`<span class="visits" data-visits></span>`}</div><a href="#main" class="circle" aria-label="${t('Top', 'للأعلى')}">${icon('arrow-up')}</a></div><nav>${pages.map((k) => link(k)).join('')}${external(playlist, 'Spotify')}${external('https://github.com/8pog/nar-portfolio', 'GitHub')}</nav><small>© <span id="year">2026</span> ABU NAR</small></div></footer>`
  return {
    header,
    main,
    footer,
    heading,
    desc,
    nav,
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
  }
}



