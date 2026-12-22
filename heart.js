// The foil is drawn at a fixed resolution so scratches survive device rotation.
function initHeart() {
  const foil = $('#foil'),
    ctx = foil.getContext('2d', { willReadFrequently: true })
  const heart = $('#heart'),
    tip = $('#scratch-tip')
  // Reset the clipping path and backing store for a repeat opening.
  foil.width = 640
  $('.scratch').classList.remove('revealed')
  heart.disabled = false
  $('.date').setAttribute('aria-hidden', 'true')
  $('#announcement').textContent = ''
  tip.hidden = false
  $('#save').hidden = true
  const shape = new Path2D(
    'M160 272C140 252 8 172 8 91C8 3 109-19 160 49C211-19 312 3 312 91C312 172 180 252 160 272Z',
  )
  ctx.scale(2, 2)
  ctx.clip(shape)
  const gold = ctx.createLinearGradient(35, 30, 270, 250)
  ;['#ae6316', '#eab954', '#ffe198', '#c98729', '#f4cc73', '#ffe9a7', '#c68020', '#f7d381'].forEach(
    (color, i) => gold.addColorStop(i / 7, color),
  )
  ctx.fillStyle = gold
  ctx.fill(shape)
  // Metallic flecks of different sizes scatter the highlights.
  const grain = ctx.getImageData(0, 0, 640, 560)
  const pixels = grain.data
  let total = 0
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue
    const noise = (Math.random() - 0.5) * 78
    for (let ch = 0; ch < 3; ch++) pixels[i + ch] += noise
    total++
  }
  ctx.putImageData(grain, 0, 0)
  for (let i = 0; i < 9500; i++) {
    ctx.fillStyle = Math.random() < 0.55 ? '#fff5c469' : '#98530c37'
    ctx.fillRect(Math.random() * 320, Math.random() * 280, Math.random() * 3, 0.3 + Math.random() * 1.8)
  }
  ctx.strokeStyle = '#a76b1e'
  ctx.lineWidth = 2
  ctx.stroke(shape)
  ctx.save()
  ctx.translate(10, 8)
  ctx.scale(0.94, 0.94)
  ctx.strokeStyle = '#fff4b6'
  ctx.stroke(shape)
  ctx.restore()
  ctx.fillStyle = '#ffface'
  for (const [x, y, s] of [
    [61, 73, 13],
    [256, 112, 10],
    [208, 52, 6],
    [136, 193, 7],
    [272, 79, 4],
    [85, 88, 4],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x, y - s)
    for (let k = 0; k < 4; k++) {
      ctx.quadraticCurveTo(
        x,
        y,
        x + Math.cos((k * Math.PI) / 2) * s,
        y + Math.sin((k * Math.PI) / 2) * s,
      )
    }
    ctx.fill()
  }
  // Engrave the couple's initials into the scratchable gold.
  ctx.save()
  ctx.textAlign = 'center'
  ctx.font = 'italic 52px Georgia, serif'
  ctx.fillStyle = '#8d510c'
  ctx.shadowColor = '#fff3ad'
  ctx.shadowOffsetY = 2
  ctx.shadowBlur = 2
  ctx.fillText(invitation.bride.first[0] + ' & ' + invitation.groom.first[0], 160, 142)
  ctx.restore()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.lineWidth = 55
  ctx.lineCap = 'round'
  let last,
    revealed = false,
    lastCheck = 0,
    stopFlight
  function reveal() {
    if (revealed) return
    revealed = true
    last = null
    $('.scratch').classList.add('revealed')
    heart.disabled = true
    $('.date').removeAttribute('aria-hidden')
    tip.hidden = true
    $('#save').hidden = false
    $('#announcement').textContent = 'Our wedding dates are 3 and 4 March 2027.'
    shedGold(50, 50, 44)
    stopFlight = flyDoves()
  }
  function scratch(e) {
    const box = foil.getBoundingClientRect()
    const x = ((e.clientX - box.left) * 320) / box.width,
      y = ((e.clientY - box.top) * 280) / box.height
    ctx.beginPath()
    ctx.moveTo(last?.x ?? x, last?.y ?? y)
    ctx.lineTo(x, y)
    ctx.stroke()
    if (!last || e.timeStamp - lastCheck > 100) shedGold(x / 3.2, y / 2.8, 3)
    last = { id: e.pointerId, x, y }
  }
  function check() {
    let remaining = 0
    const data = ctx.getImageData(0, 0, 640, 560).data
    for (let i = 3; i < data.length; i += 32) if (data[i]) remaining++
    if ((remaining * 8) / total < 0.66) reveal()
  }
  let hold
  heart.onpointerdown = (e) => {
    if (revealed || !e.isPrimary || e.button !== 0) return
    heart.setPointerCapture(e.pointerId)
    scratch(e)
    clearTimeout(hold)
    hold = setTimeout(() => {
      if (last && !revealed) reveal()
    }, 1150)
  }
  heart.onpointermove = (e) => {
    if (last?.id !== e.pointerId) return
    scratch(e)
    if (e.timeStamp - lastCheck > 100) {
      lastCheck = e.timeStamp
      check()
    }
  }
  heart.onlostpointercapture = () => {
    if (last) {
      last = null
      check()
    }
  }
  heart.onclick = (e) => {
    if (e.detail === 0) reveal()
  }
  tip.onclick = reveal
  heart.onpointerup = heart.onpointercancel = () => clearTimeout(hold)
  return () => {
    clearTimeout(hold)
    stopFlight?.()
  }
}

// Local coordinates in the bird are anchored at its toes. Wings have separate
// shoulder and wrist strokes. The primaries trail the wrist on each upstroke.
function drawDove(c, flight, phase, glide, nod) {
  const mix = (a, b, t) => a + (b - a) * t
  const shade = (x, y, x2, y2, ...colors) => {
    const g = c.createLinearGradient(x, y, x2, y2)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function paint(d, fill, stroke = '#b4b7c3', line = 0.42) {
    const path = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(path)
    }
    if (stroke) {
      c.lineWidth = line
      c.strokeStyle = stroke
      c.stroke(path)
    }
  }
  function wing(far) {
    c.save()
    c.translate(0, -23)
    const beat = Math.sin(phase + (far ? 0.13 : 0))
    const sweep = mix(beat, 0.24, glide)
    const lift = flight * (far ? -0.72 : -1)
    const elbowX = flight * (far ? 16 : 3)
    const elbowY = lift * (11 + sweep * 22 + (far ? 13 : 0))
    const tipY = lift * (17 + Math.sin(phase - 0.6) * (1 - glide) * 28 + (far ? 13 : 0))
    const tipX = flight * ((far ? 21 : -8) - 16 * (1 - Math.abs(sweep)))
    c.scale(1, flight)
    const white = far ? '#edf0f8' : 'white'
    const feather = shade(0, 0, -15, elbowY + tipY, far ? '#b8c2d1' : '#d0d6e1', white, '#fff')
    for (let i = 0; i < 12; i++) {
      const t = i / 11
      const x = tipX - 36 * t + 6 * t * t
      const y = elbowY + tipY * (1 - t * t) + t * 13
      const a = elbowX - 14 * t - 9 * t * t,
        b = elbowY * (1 - t * 0.5)
      const w = 3.1 + 1.6 * t
      paint(
        'M-15 2 Q' +
          (a - w) +
          ' ' +
          b +
          ' ' +
          (x - w) +
          ' ' +
          (y + 1) +
          ' Q' +
          x +
          ' ' +
          (y - 3) +
          ' ' +
          (x + w) +
          ' ' +
          (y + 1) +
          ' Q' +
          (a + w) +
          ' ' +
          b +
          ' 7 0 Z',
        feather,
        '#c6ccd7',
        0.34,
      )
    }
    paint(
      'M-18 1 Q-17 ' +
        elbowY * 0.78 +
        ' ' +
        elbowX +
        ' ' +
        elbowY +
        ' Q' +
        (elbowX + 6) +
        ' ' +
        elbowY +
        ' 9 0 Q0 5 -18 1Z',
      shade(0, 0, 0, elbowY, far ? '#d3dbe7' : '#eef0f8', white),
      null,
    )
    c.restore()
  }
  c.clearRect(-72, -120, 144, 164)
  c.save()
  c.translate(0, -21)
  c.rotate(0.29 * flight)
  c.translate(0, 21)
  // Tail fan
  for (let n = -3; n <= 3; n++) {
    c.save()
    c.translate(-10, -17)
    c.rotate(-0.54 + flight * 0.18 + n * (0.045 + 0.06 * flight))
    paint(
      'M0 -4 Q-28 -6 -37 -2 Q-40 2 -36 3 Q-17 6 0 4Z',
      shade(-26, -4, -24, 4, '#fff', '#f6f7fb', '#d1d8e3'),
    )
    c.restore()
  }
  if (flight > 0.04) wing(true)
  if (flight < 0.84) {
    c.save()
    c.translate(-flight * 7, -flight * 6)
    paint('M-6 -12L-5 -2L-8 0M-5 -2L-1 0M4 -11L3 -1L8 0M3 -1L1 0', null, '#c07c60', 1.25)
    c.restore()
  }
  const body = shade(-6, -30, 0, -7, '#fff', '#fff', '#f3f4fb', '#ccd1dc')
  paint('M-28 -9Q-14 -27 -3 -29Q7 -31 9 -40L22 -32C16 -25 25 -19 13 -10Q0 1 -28 -9Z', body)
  c.save()
  c.translate(13, -32)
  c.rotate(nod - 0.4 * flight)
  paint('M6 -6L17 -2L8 0Z', '#df9664', '#ad6847')
  paint(
    'M-10 5C-6 1 -12 -9 -2 -12C4 -14 9 -10 10 -5Q9 -2 7 2L7 8',
    shade(-6, -5, 5, 2, '#edf0fa', '#fff', '#fff'),
    null,
  )
  paint('M-9 -1Q-10 -11 -2 -12Q7 -14 10 -5M10 -3L7 1', null)
  paint('M5 -6a1.85 1.85 0 1 1 -3.7 0a1.85 1.85 0 1 1 3.7 0', '#3e332f', null)
  c.fillStyle = '#fff'
  c.fillRect(3, -7, 0.9, 0.85)
  c.restore()
  if (flight < 0.98) {
    c.save()
    c.translate(0, -22)
    c.rotate(flight * 0.52)
    paint(
      'M8 1 Q2 -14 -15 1L-33 15Q-26 16 -20 13Q-17 15 -12 11Q-3 13 4 8Q9 4 8 1',
      shade(-4, -5, 3, 10, '#fff', '#fbfbff', '#dbe0e9'),
    )
    paint('M-24 12L-11 4M-19 12L-7 5M-13 11L-3 6M-8 1Q-4 5 -3 2Q-1 5 1 2', null, '#c8cdd7', 0.52)
    c.restore()
  }
  if (flight > 0.04) wing(false)
  c.restore()
}
function flyDoves() {
  const layer = $('.doves')
  const birds = [1, -1].map((side, i) => {
    const bird = element('canvas', 'dove')
    bird.width = 432
    bird.height = 480
    const ctx = bird.getContext('2d')
    ctx.scale(3, 3)
    ctx.translate(72, 120)
    bird.style.left = (i ? 73.1 : 26.9) + '%'
    layer.append(bird)
    return { bird, ctx, side }
  })
  const start = performance.now(),
    initialY = scrollY
  let takeoff = 0,
    completed = false
  function clear() {
    completed = true
    removeEventListener('scroll', onScroll)
    cancelAnimationFrame(raf)
    layer.replaceChildren()
  }
  function onScroll() {
    if (!takeoff && scrollY > initialY + 26) {
      takeoff = Math.max(performance.now(), start + (motion.matches ? 0 : 2370))
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(render)
      removeEventListener('scroll', onScroll)
    }
  }
  addEventListener('scroll', onScroll, { passive: true })
  // Each approach sweeps down, flares, then settles. On departure the pair
  // cross at different heights, each continuing towards the opposite edge.
  let raf
  function render(now) {
    if (completed) return
    const box = layer.getBoundingClientRect()
    let resting = true,
      gone = true
    birds.forEach(({ bird, ctx, side }, i) => {
      const arrival = motion.matches ? 1 : limit((now - start - 105 - i * 165) / 1860)
      const exit = takeoff ? (motion.matches ? 1 : limit((now - takeoff - 260 * i) / 1620)) : 0
      const u = 1 - arrival
      const perch = box.left + box.width * (i ? 0.731 : 0.269)
      const near = i ? innerWidth - perch : perch
      const far = innerWidth - near
      const x = side * (-(near + 110) * u ** 1.5 + (far + 120) * exit ** 1.27)
      // As the toes leave the heart, release the birds from the scrolling paper.
      const drift = smooth(exit * 6) * Math.min(innerHeight * 0.7, Math.max(0, scrollY - initialY - 40))
      const y =
        drift -
        u * box.height * 0.42 -
        Math.sin(2 * Math.PI * u) * box.height * 0.13 -
        exit * box.height * (i ? 0.76 : 1.1) -
        Math.sin(Math.PI * exit) * box.height * (i ? 0.15 : 0.49)
      const flight = smooth(u * 7) + smooth(exit * 8)
      const glide =
        smooth((arrival - 0.28) * 10) * smooth((0.61 - arrival) * 10) + smooth((exit - 0.56) * 8)
      const phase = (now - start + i * 66) * 0.0195 + Math.sin(arrival * 9) * 0.8
      const bob = (1 - glide) * Math.cos(phase) * flight * 2
      const angle = side * flight * (exit ? -24 + exit * 22 : Math.cos(arrival * 6) * -10)
      const size = 1 - 0.34 * u - 0.28 * exit
      bird.style.transform =
        'translate(-50%,25%) translate(' +
        x +
        'px,' +
        (y + bob) +
        'px) rotate(' +
        angle +
        'deg) scale(' +
        side * size +
        ',' +
        size +
        ')'
      drawDove(ctx, flight, phase, glide, motion.matches ? 0 : Math.sin(now * 0.002 + i * 2) * 0.07)
      if (arrival < 1 || exit > 0 || takeoff) resting = false
      if (exit < 1) gone = false
    })
    if (gone) {
      clear()
      return
    }
    if (!resting) raf = requestAnimationFrame(render)
    else if (!motion.matches)
      setTimeout(() => {
        if (!completed && !takeoff) raf = requestAnimationFrame(render)
      }, 100)
  }
  raf = requestAnimationFrame(render)
  return clear
}
