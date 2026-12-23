const $ = (selector, parent = document) => parent.querySelector(selector)
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)]
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const limit = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => limit(x) ** 2 * (3 - 2 * limit(x))

function initCover() {
  const cover = $('#cover'),
    pull = $('#pull'),
    band = $('#band')
  const [left, right] = $$('.loop'),
    [lt, rt] = $$('.tail')
  const knot = $('.knot'),
    charm = $('.charm')
  let drag,
    opening = false,
    frame,
    distance = 0
  let width, bow, thickness
  for (const [i, [x, y]] of [
    [20, 36],
    [13, 23],
    [26, 66],
    [78, 29],
    [86, 42],
    [73, 62],
    [31, 10],
    [67, 8],
    [92, 58],
    [48, 42],
    [8, 51],
  ].entries()) {
    const star = document.createElement('i')
    star.style.cssText = 'top:' + y + '%;left:' + x + '%;animation-delay:-' + i * 1.73 + 's'
    $('.glints').append(star)
  }

  // Both leaves share one continuous composition before they swing open.
  const sheet = $('.cover-sheet')
  const second = sheet.cloneNode(true)
  second.classList.add('right-leaf')
  second.setAttribute('aria-hidden', 'true')
  sheet.after(second)

  // Rebuild the satin and pearl curves from the knot's current tension.
  function bend(y, split = 0) {
    distance = y
    const x = width * 0.5 - split * (width * 0.5 + bow * 0.55)
    const h = thickness / 2
    const curve = 'M-3 0 C' + x * 0.4 + ' 0 ' + x * 0.8 + ' ' + y + ' ' + x + ' ' + y
    const shape =
      curve +
      ' v' +
      thickness +
      ' C' +
      x * 0.8 +
      ' ' +
      (y + thickness) +
      ' ' +
      x * 0.4 +
      ' ' +
      thickness +
      ' -3 ' +
      thickness +
      ' Z'
    $$('.cloth', band).forEach((p) => {
      p.setAttribute('d', shape)
      p.setAttribute('transform', 'translate(0 ' + -h + ')')
    })
    const drop = Math.min(bow * 0.18, width * 0.055) + h
    $$('.thread', band).forEach((p) =>
      p.setAttribute(
        'd',
        'M-3 ' + (h + 5) + ' Q' + x / 2 + ' ' + (drop * 1.8 + y * 0.5) + ' ' + x + ' ' + (y + h / 2),
      ),
    )
    pull.style.top = y + 'px'
  }
  function measure() {
    if (cover.hidden) return
    width = cover.clientWidth
    bow = pull.offsetWidth
    thickness = Math.max(14, bow * 0.138)
    $('#mirror').setAttribute('transform', 'translate(' + width + ' 0) scale(-1 1)')
    bend(distance)
  }
  measure()
  addEventListener('resize', measure)

  function open() {
    if (opening || cover.hidden) return
    cancelAnimationFrame(frame)
    opening = true
    document.dispatchEvent(new Event('invitation-open'))
    drag = null
    cover.classList.add('opening')
    const from = distance
    const start = performance.now()
    const animate = (now) => {
      const t = (now - start) / 1000
      const releaseR = smooth((t - 0.14) / 0.37),
        releaseL = smooth((t - 0.34) / 0.36)
      const part = smooth((t - 0.66) / 0.59)
      const tug = from + (bow * 0.25 - from) * smooth(t / 0.3)
      bend(tug + bow * (0.07 * releaseL + 0.13 * part - 0.22 * part ** 3), part)
      const offset = part * (width / 2 + bow * 0.55)
      right.style.transform =
        'rotate(' + releaseR * 64 + 'deg) scale(' + (1 - releaseR) + ', ' + (1 - releaseR * 0.86) + ')'
      left.style.transform =
        'rotate(' + -releaseL * 64 + 'deg) scale(' + (1 - releaseL) + ', ' + (1 - releaseL * 0.86) + ')'
      knot.style.transform = 'translateX(' + offset + 'px) scale(' + (1 - 0.62 * part) + ')'
      for (const [node, dir, f] of [
        [lt, -1, releaseL],
        [rt, 1, releaseR],
      ]) {
        node.style.transform =
          'translateX(' +
          dir * offset +
          'px) rotate(' +
          dir * (f * 27 - 69 * part) +
          'deg) scale(' +
          (1 - f * 0.17) +
          ',' +
          (1 + f * 0.32) +
          ')'
      }
      charm.style.translate = offset + 'px'
      charm.style.rotate = -part * 60 + 'deg'
      if (t < 1.26) frame = requestAnimationFrame(animate)
      else $('.ribbon').style.visibility = 'hidden'
    }
    if (!motion.matches) frame = requestAnimationFrame(animate)
    // Let Ganpati Ji appear as the gates part, so the opening feels continuous.
    setTimeout(() => $('#welcome').classList.add('unfold'), motion.matches ? 0 : 1100)
    setTimeout(
      () => {
        cover.hidden = true
        $('#invitation').inert = false
        document.documentElement.classList.remove('sealed')
        $('#welcome').focus({ preventScroll: true })
      },
      motion.matches ? 0 : 2400,
    )
  }
  pull.addEventListener('pointerdown', (e) => {
    if (opening || !e.isPrimary || e.button !== 0) return
    cancelAnimationFrame(frame)
    drag = { id: e.pointerId, y: e.clientY - distance }
    pull.setPointerCapture(e.pointerId)
  })
  pull.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    const dy = Math.max(0, e.clientY - drag.y)
    bend(bow * 0.34 * Math.tanh(dy / (bow * 0.34)))
    if (dy > bow * 0.22) open()
  })
  pull.addEventListener('pointercancel', () => {
    drag = null
    if (!opening) bend(0)
  })
  pull.addEventListener('pointerup', (e) => {
    if (e.pointerId === drag?.id) open()
  })
  // A tap anywhere on the painting is equivalent to pulling the satin knot.
  cover.addEventListener('click', open)
  pull.onclick = open
  $('#open').onclick = open
  $('#replay').onclick = () => {
    $('#nav').close()
    document.documentElement.classList.add('sealed')
    window.scrollTo({ top: 0, behavior: 'instant' })
    $('#invitation').inert = true
    cover.classList.remove('opening')
    $('#welcome').classList.remove('unfold')
    cover.hidden = false
    opening = false
    for (const el of [lt, rt, left, right, knot, charm, $('.ribbon')]) el.removeAttribute('style')
    distance = 0
    measure()
    pull.focus({ preventScroll: true })
  }
}
