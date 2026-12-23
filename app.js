const { bride, groom, events, venue, address } = invitation
const couple = bride.first + ' & ' + groom.first
function element(tag, cls, text) {
  const el = document.createElement(tag)
  if (cls) el.className = cls
  if (text) el.textContent = text
  return el
}
$$('[data-text]').forEach(
  (el) => (el.textContent = el.dataset.text.split('.').reduce((obj, key) => obj[key], invitation)),
)
$$('[data-person]').forEach((el) => {
  const person = invitation[el.dataset.person]
  el.textContent = person.first + ' ' + person.surname
})
$$('[data-names]').forEach((el) =>
  el.append(element('span', '', bride.first), element('em', '', '&'), element('span', '', groom.first)),
)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
window.scrollTo({ top: 0, behavior: 'instant' })
initCover()
let resetHeart = initHeart()
$('#replay').addEventListener('click', () => {
  resetHeart()
  resetHeart = initHeart()
})

const locationText = venue + ', ' + address
const route =
  'https://www.google.com/maps/dir/?api=1&destination=' +
  encodeURIComponent(venue + ' Resort, ' + address)
$('#map').href = route
const dayLabel = (date) =>
  new Date(date + 'T12:00:00+05:30').toLocaleDateString('en-GB', {
    timeZone: 'Asia/Kolkata',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
const startDate = (event) => new Date(event.date + 'T' + event.time + ':00+05:30')
const clockLabel = (event) =>
  startDate(event).toLocaleTimeString('en-US', {
    timeZone: 'Asia/Kolkata',
    hour: 'numeric',
    minute: '2-digit',
  })

// Use UTC timestamps in the calendar file to preserve the actual Indian start
// times even if a guest opens the file on a phone in a different time zone.
function calendar(selected) {
  const utc = (d) =>
    d
      .toISOString()
      .replace(/[-:]/g, '')
      .replace(/\.\d+Z/, 'Z')
  const plain = (s) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Muskan and Parth//Wedding//EN',
    'CALSCALE:GREGORIAN',
  ]
  for (const ev of selected) {
    const time = utc(startDate(ev))
    lines.push(
      'BEGIN:VEVENT',
      'UID:mp-' + time + '@seasons-park.local',
      'DTSTAMP:' + utc(new Date()),
      'DTSTART:' + time,
      'SUMMARY:' + plain(couple + ' · ' + ev.title),
      'LOCATION:' + plain(locationText),
      ...(ev.dress || ev.detail
        ? [
            'DESCRIPTION:' +
              plain([ev.detail, ev.dress && 'Dress code — ' + ev.dress].filter(Boolean).join('\n')),
          ]
        : []),
      'GEO:24.5003733;73.6562073',
      'URL:' + route,
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR', '')
  const ics = lines.map((s) => s.replace(/(.{70})(?=.)/gu, '$1\r\n ')).join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const link = element('a')
  link.download =
    'Muskan-Parth-' +
    (selected.length > 1 ? 'Celebrations' : selected[0].title.replace(/[^a-z]+/gi, '-')) +
    '.ics'
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
$('#save').onclick = () => calendar(events)
for (const ev of events) {
  const article = element('article', 'event')
  article.dataset.theme = ['carnival', 'cocktail', 'baraat', 'wedding', 'reception'][ev.scene]
  article.id = article.dataset.theme
  const scene = element('div', 'scene')
  const photo = element('img')
  photo.src = 'assets/themes/' + article.dataset.theme + '.webp'
  photo.alt = themeDescriptions[ev.scene]
  photo.loading = ev.scene === 0 ? 'eager' : 'lazy'
  photo.width = 596
  photo.height = 433
  scene.append(photo)
  const info = element('div', 'event-text')
  info.append(element('p', 'day', dayLabel(ev.date)), element('h3', '', ev.title))
  if (ev.detail) info.append(element('p', 'detail', ev.detail))
  const hour = element('p', 'hour', clockLabel(ev))
  if (ev.onwards) hour.append(element('span', '', ' onwards'))
  const save = element('button', 'action')
  save.innerHTML = '<svg class="icon"><use href="#calendar"/></svg>Add to calendar'
  save.setAttribute('aria-label', 'Add ' + ev.title + ' to calendar')
  save.onclick = () => calendar([ev])
  info.append(hour)
  if (ev.dress) {
    const dress = element('p', 'dress')
    dress.append(element('small', '', 'Dress code'), ev.dress)
    info.append(dress)
  }
  info.append(save)
  makeChapter(article, scene, info, ev.scene)
  $('#itinerary').append(article)
}
for (const [label, ...names] of invitation.family[0].groups) {
  const group = element('section', 'family-group appear')
  group.append(element('h3', '', label))
  for (const name of names) {
    const p = element('p')
    const pair = name.split(' & ')
    if (pair.length === 2 && !name.includes(',')) {
      p.append(element('span', '', pair[0]), element('em', '', ' & '), element('span', '', pair[1]))
    } else p.textContent = name
    group.append(p)
  }
  $('#acknowledgements').append(group)
}
const units = ['Days', 'Hours', 'Minutes', 'Seconds']
const count = units.map((label) => {
  const box = element('div'),
    value = element('span')
  box.append(value, element('small', '', label))
  $('#countdown').append(box)
  return value
})
function updateTime() {
  const left = Math.max(0, Math.floor((startDate(events[0]) - Date.now()) / 1000))
  if (!left) {
    $('#count-title').textContent = '3 & 4 March 2027'
    $('#countdown').hidden = true
    clearInterval(timer)
  } else {
    const values = [
      Math.floor(left / 86400),
      Math.floor(left / 3600) % 24,
      Math.floor(left / 60) % 60,
      left % 60,
    ]
    count.forEach((span, i) => (span.textContent = String(values[i]).padStart(2, '0')))
  }
}
const timer = setInterval(updateTime, 1000)
updateTime()

// Native dialogs provide keyboard focus containment, Escape and focus return.
for (const dialog of $$('dialog')) {
  $('.close', dialog).onclick = () => dialog.close()
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (
      dialog.id === 'viewer' ||
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close()
  })
}
$('#menu').onclick = () => $('#nav').showModal()
$$('nav a').forEach((link) => (link.onclick = () => $('#nav').close()))
const viewer = $('#viewer')
let index = 0
const photos = [
  ['together-18', 'Muskan and Parth overlooking the hills'],
  ['together-17', 'An evening together on the terrace'],
  ['together-15', 'Muskan and Parth smiling on the lawn'],
]
function view(src, alt, solo = false) {
  const img = $('img', viewer)
  img.src = src
  img.alt = alt
  $$('.round', viewer).forEach((node) => (node.hidden = solo))
  if (!viewer.open) viewer.showModal()
}
$('.resort').onclick = () => {
  const img = $('.resort img')
  view(img.src, img.alt, true)
}
function selectPhoto(next) {
  index = (next + photos.length) % photos.length
  $$('.photo').forEach((btn, i) => {
    const slot = (i - index + photos.length) % photos.length
    btn.dataset.slot = slot
    btn.inert = slot !== 0
    btn.setAttribute('aria-label', (slot ? 'Show ' : 'Enlarge ') + photos[i][1])
    $('#pages').children[i].setAttribute('aria-current', String(i === index))
  })
  if (viewer.open) view('assets/photos/' + photos[index][0] + '.jpg', photos[index][1])
}
photos.forEach(([file, alt], i) => {
  const img = element('img'),
    btn = element('button', 'photo')
  img.loading = 'lazy'
  img.alt = alt
  img.src = 'assets/photos/' + file + '.jpg'
  img.draggable = false
  btn.dataset.index = i
  btn.append(img)
  btn.onclick = () => (index === i ? view(img.src, alt) : selectPhoto(i))
  $('#photos').append(btn)
  const dot = element('button')
  dot.setAttribute('aria-label', 'Photo ' + (i + 1))
  dot.append(img.cloneNode())
  dot.onclick = () => selectPhoto(i)
  $('#pages').append(dot)
})
selectPhoto(0)
for (const root of [$('.gallery'), viewer]) {
  const prev = $('.prev', root),
    next = $('.next', root)
  prev.onclick = () => selectPhoto(index - 1)
  next.onclick = () => selectPhoto(index + 1)
  root.addEventListener('keydown', (e) => {
    if (prev.hidden) return
    if (e.key === 'ArrowLeft') prev.click()
    if (e.key === 'ArrowRight') next.click()
  })
  let x,
    swiped = false
  root.addEventListener('pointerdown', (e) => {
    x = e.clientX
    swiped = false
  })
  root.addEventListener('pointerup', (e) => {
    if (!prev.hidden && Math.abs(e.clientX - x) > 38) {
      swiped = true
      selectPhoto(index + (x > e.clientX ? 1 : -1))
    }
  })
  root.addEventListener(
    'click',
    (e) => {
      if (swiped && e.detail) {
        e.stopPropagation()
        swiped = false
      }
    },
    true,
  )
}

async function copyText(button, text) {
  const original = button.textContent
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = 'Copied'
    setTimeout(() => (button.textContent = original), 1800)
  } catch {
    window.prompt('Copy this text', text)
  }
}
$('#copy').onclick = (e) => copyText(e.currentTarget, locationText)
const form = $('#rsvp form')
if (invitation.whatsappNumber) $('#handoff').textContent = 'Review and send your reply on WhatsApp.'
form.onchange = () => {
  const decline = form.elements.attending.value === 'no'
  form.elements.count.disabled = decline
  $('.guest-count', form).hidden = decline
  $('#reply-status').textContent = ''
}
for (const button of $$('[data-step]', form)) {
  button.onclick = () => {
    const field = form.elements.count
    if (!field.validity.valid) field.value = '1'
    field.value = String(Math.max(1, Number(field.value) + Number(button.dataset.step)))
    form.dispatchEvent(new Event('change'))
  }
}
function reply() {
  const data = new FormData(form)
  const name = data.get('guest').trim()
  const guests = Number(data.get('count'))
  const words =
    guests > 1
      ? 'We will gladly join you (' + guests + ' guests).'
      : guests
        ? 'I will gladly join you.'
        : 'With regrets, I won’t be able to attend.'
  return ['RSVP for ' + couple + ' · 3 & 4 March 2027', name, words, data.get('note').trim()]
    .filter(Boolean)
    .join('\n')
}
form.onsubmit = (e) => {
  e.preventDefault()
  window.open(
    'https://wa.me/' + invitation.whatsappNumber + '?text=' + encodeURIComponent(reply()),
    '_blank',
    'noopener,noreferrer',
  )
  $('#reply-status').textContent = 'Your reply is ready. Send it to your host in WhatsApp.'
}
$('#copy-reply').onclick = (e) => {
  if (form.reportValidity()) copyText(e.currentTarget, reply())
}

// Keep one soundtrack playing through scrolling, dialogs and opening replays.
const audio = $('#soundtrack')
const player = $('#music')
audio.volume = 0.55
let soundtrackStarted = false
function syncMusic() {
  const playing = !audio.paused && !audio.ended
  player.setAttribute('aria-pressed', String(playing))
  player.setAttribute('aria-label', playing ? 'Pause music' : 'Play music')
}
audio.addEventListener('playing', syncMusic)
audio.addEventListener('pause', syncMusic)
audio.addEventListener('error', syncMusic)
async function playMusic() {
  try {
    await audio.play()
    soundtrackStarted = true
  } catch {
    // Browsers that require another gesture leave the music button available.
  }
  syncMusic()
}
function startSoundtrack() {
  if (!soundtrackStarted) void playMusic()
}
document.addEventListener('invitation-open', startSoundtrack)
// Touch browsers can grant audio permission on release after a ribbon drag.
$('#cover').addEventListener('pointerup', () => {
  if ($('#cover').classList.contains('opening')) startSoundtrack()
})
player.onclick = () => {
  if (audio.paused) void playMusic()
  else {
    audio.pause()
    syncMusic()
  }
}
initStorybook()
const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries)
      if (entry.isIntersecting) {
        entry.target.classList.add('shown')
        observer.unobserve(entry.target)
      }
  },
  { rootMargin: '0px 0px -4% 0px' },
)
$$('.appear').forEach((section) => observer.observe(section))

// Give each section a steady reading rhythm, including lines that enter
// in separate observer callbacks while a guest scrolls.
if (!motion.matches && 'IntersectionObserver' in window) {
  const groups = [
    ['#blessings .paper', 'p, h2, em.flanked'],
    ['#celebrations header, #moments header, #family header', 'p, h2'],
    ['.event-text', 'p, h3, button'],
    ['.venue-layout > div', 'p, h2, address, a, button'],
    ['.family-group', 'h3, p'],
    ['#reply > div', '#count-title, .countdown, .closing, p[data-text], .names'],
    ['.reply-intro', 'p, h2'],
    ['#rsvp form', 'label, legend, button.primary, #handoff, #copy-reply'],
  ]
  const orderedLines = new Map()
  const nextLineAt = new WeakMap()
  const textObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)
      visible.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
      const now = performance.now()
      for (const line of visible) {
        const group = orderedLines.get(line)
        const startsAt = Math.max(now, nextLineAt.get(group) || 0)
        line.style.setProperty('--line-delay', startsAt - now + 'ms')
        line.classList.add('text-shown')
        nextLineAt.set(group, startsAt + 280)
        textObserver.unobserve(line)
      }
    },
    { rootMargin: '0px 0px -2% 0px' },
  )
  for (const [selector, lines] of groups) {
    for (const group of $$(selector)) {
      for (const line of $$(lines, group)) {
        line.classList.add('text-reveal')
        orderedLines.set(line, group)
        textObserver.observe(line)
      }
    }
  }
}
