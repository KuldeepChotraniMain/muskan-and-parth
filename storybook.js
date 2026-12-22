const themeDescriptions = [
  'Cocktails and lawn games on a sunny resort lawn set with white and lavender flowers',
  'An emerald cocktail bar and dance floor lit by chandeliers',
  'Dhol drums and pink parasols welcome the Baraat in a flower-strewn courtyard',
  'A wedding mandap of pink and white lotuses at the end of a garden aisle',
  'Candlelit reception tables with gold details in a warmly lit ballroom',
]

function makeChapter(article, scene, info, i) {
  const number = element('div', 'chapter-number')
  number.setAttribute('aria-hidden', 'true')
  number.append(element('span', '', String(i + 1)))
  const page = element('div', 'chapter-page')
  const frame = element('div', 'painting')
  const doors = element('div', 'doors')
  doors.setAttribute('aria-hidden', 'true')
  doors.append(element('i'), element('i'))
  frame.append(scene, doors)
  page.append(frame, info)
  article.append(number, page)
}

// Vary depth, flutter and wind independently. Falling petals stay at the
// edges, so the couple's faces and the schedule remain clear.
function sprinklePetals() {
  const layer = $('#petals')
  for (let i = 0; i < 14; i++) {
    const petal = element('i')
    const speed = 10 + Math.random() * 10
    petal.style.cssText =
      'left:' +
      (i % 2 ? 76 + Math.random() * 23 : Math.random() * 23) +
      '%;' +
      'width:' +
      (6 + Math.random() * 10) +
      'px;--drift:' +
      (Math.random() * 12 - 6) +
      'vw;' +
      '--speed:' +
      speed +
      's;--delay:-' +
      Math.random() * speed +
      's;--spin:' +
      (2.8 + Math.random() * 3) +
      's'
    layer.append(petal)
  }
}

function initStorybook() {
  sprinklePetals()
  const flowers = $('.ganpati-flowers')
  const positions = [-31, 19, -11, 32, 7, -23, 25, -3, 15, -29, 3, 30, -17, 23, -7, -26]
  positions.forEach((position, index) => {
    const petal = element('i')
    petal.style.setProperty('--petal-x', position + '%')
    petal.style.setProperty('--petal-size', 9 + (index % 4) * 3 + 'px')
    petal.style.setProperty('--petal-delay', 700 + index * 177 + 'ms')
    petal.style.setProperty('--petal-duration', 2850 + (index % 5) * 170 + 'ms')
    flowers.append(petal)
  })
  const bloom = $('.lotus-bloom')
  for (let i = -5; i <= 5; i++) {
    const leaf = element('i')
    leaf.style.cssText =
      '--angle:' +
      i * 17 +
      'deg;--size:' +
      (1 - Math.abs(i) * 0.028) +
      ';--wait:' +
      Math.abs(i) * 55 +
      'ms'
    leaf.style.zIndex = Math.abs(i)
    bloom.append(leaf)
  }
  const chapters = $$('.event')
  // Open each painted gate once the guest reaches its portrait. Keep it open
  // on return so scrolling back to check a time always shows the details.
  const turns = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          const chapter = entry.target.closest('.event')
          chapter.classList.add('entered')
          turns.unobserve(entry.target)
        }
    },
    { rootMargin: '0px 0px -23% 0px' },
  )
  for (const chapter of chapters) {
    const frame = $('.chapter-page', chapter)
    turns.observe(frame)
    chapter.onfocusin = () => chapter.classList.add('entered')
    frame.onclick = () => chapter.classList.add('entered')
  }
  $('#replay').addEventListener('click', () => {
    for (const chapter of chapters) {
      chapter.classList.remove('entered')
      turns.observe($('.chapter-page', chapter))
    }
  })
  // Let the storybook recede as the invitation comes forward.
  const stage = $('#welcome'),
    scenery = $('.wedding-backdrop')
  let scheduled = false
  function recede() {
    scheduled = false
    if (motion.matches || scrollY > stage.offsetHeight) return
    scenery.style.translate = '0 ' + scrollY * 0.09 + 'px'
    $('.book-view').style.translate = '0 ' + scrollY * 0.135 + 'px'
  }
  addEventListener(
    'scroll',
    () => {
      if (!scheduled) {
        scheduled = true
        requestAnimationFrame(recede)
      }
    },
    { passive: true },
  )
}

function shedGold(x, y, amount = 4) {
  if (motion.matches) return
  const root = $('.scratch')
  for (let i = 0; i < amount; i++) {
    const bit = element('i', 'flake')
    const angle = Math.random() * Math.PI * 2
    const length = (amount > 6 ? 115 : 15) + Math.random() * (amount > 6 ? 120 : 36)
    const dx = Math.sin(angle) * length,
      dy = Math.cos(angle) * length
    bit.style.left = x + '%'
    bit.style.top = y + '%'
    root.append(bit)
    const animation = bit.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.5)', opacity: 1 },
        {
          transform: 'translate(' + dx * 0.65 + 'px,' + dy * 0.65 + 'px) rotate(90deg) scale(1)',
          opacity: 1,
          offset: 0.4,
        },
        {
          transform: 'translate(' + dx + 'px,' + (dy + 26) + 'px) rotate(195deg) scale(.1)',
          opacity: 0,
        },
      ],
      { duration: amount > 6 ? 1250 : 550, easing: 'ease-out' },
    )
    animation.onfinish = () => bit.remove()
  }
}
