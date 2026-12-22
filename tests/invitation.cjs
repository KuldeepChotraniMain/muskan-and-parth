const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const site = require('../scripts/site.cjs').server()
const shots = process.env.SCREENSHOTS
const errors = []
async function check(browser, width, height, mode) {
  const touch = width < 1000
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: mode === 'drag' ? 'no-preference' : 'reduce',
    timezoneId: 'America/New_York',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  try {
    const p = await ctx.newPage()
    p.setDefaultTimeout(6000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('requestfailed', (r) => errors.push(r.url()))
    p.on('response', (r) => {
      if (!r.ok()) errors.push(r.url())
    })
    await p.addInitScript(() => {
      window.open = (url) => {
        window.outgoing = url
      }
    })
    const pic = async (name) => {
      if (shots)
        await p.screenshot({ path: path.join(shots, 'mp-' + name + width + '.jpg'), quality: 95 })
    }
    const css = (sel) => p.locator(sel)
    const visible = (sel) => css(sel).isVisible()
    const hit = async (sel) => {
      if (touch) await css(sel).tap()
      else await css(sel).click()
    }
    const jump = (sel) =>
      css(sel).evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }))
    const download = async (locator) => {
      const [file] = await Promise.all([p.waitForEvent('download'), locator.click()])
      const content = await fs.readFile(await file.path(), 'utf8')
      assert(file.suggestedFilename().endsWith('.ics'))
      assert(content.includes('GEO:24.5003733;73.6562073'))
      assert(content.includes('LOCATION:Seasons Park'))
      const unfolded = content.replaceAll('\r\n ', '').replaceAll('\\,', ',')
      const dressCodes = await p.evaluate(() =>
        invitation.events.filter((ev) => ev.dress).map((ev) => [ev.title, ev.dress]),
      )
      for (const [title, dress] of dressCodes) {
        if (unfolded.includes(' · ' + title + '\r\n')) assert(unfolded.includes('Dress code — ' + dress))
      }
      assert(content.split('\r\n').every((s) => Buffer.byteLength(s) <= 75))
      return content.match(/DTSTART:\d+T\d+Z/g)
    }
    await p.goto('http://127.0.0.1:' + site.address().port)
    await p.evaluate(() => document.fonts.ready)
    assert.equal(await p.evaluate(() => document.body.scrollWidth), width)
    await css('.cover-sheet:not(.right-leaf) .couple img').evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)),
    )
    await pic('cover')
    assert.equal((await css('#cover').boundingBox()).height, height)
    assert.equal((await css('.cover-sheet:not(.right-leaf) .couple img').boundingBox()).height, height)
    const art = await css('.cover-sheet:not(.right-leaf) .couple img').evaluate((img) => img.currentSrc)
    assert(art.endsWith(width > height ? 'cover-wide.webp' : 'cover-phone.webp'))
    assert(
      (await css('.cover-sheet:not(.right-leaf) .lettering .names').textContent()).includes('Muskan'),
    )
    const touchSession = touch ? await ctx.newCDPSession(p) : null
    const gesture = async (points) => {
      if (touch) {
        const send = (type, pt) =>
          touchSession.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: pt ? [{ x: pt[0], y: pt[1] }] : [],
          })
        await send('touchStart', points[0])
        for (const v of points.slice(1)) await send('touchMove', v)
        await send('touchEnd')
      } else {
        await p.mouse.move(...points[0])
        await p.mouse.down()
        for (const point of points.slice(1)) await p.mouse.move(...point, { steps: 6 })
        await p.mouse.up()
      }
    }
    if (mode === 'drag') {
      const a = await css('#pull').boundingBox()
      await gesture([0, 14, 28, 48, 62, 78].map((y) => [a.x + a.width / 2, a.y + a.height * 0.37 + y]))
    } else if (mode === 'keys') await css('#pull').press('Enter')
    else await hit('#open')
    await css('#cover').waitFor({ state: 'hidden' })
    assert.equal(await p.evaluate(() => scrollY), 0)
    await pic('open')
    const tip = await css('#scratch-tip').boundingBox()
    assert(
      tip.y + tip.height <= height + 2,
      width + ' scratch prompt below fold ' + (tip.y + tip.height),
    )
    if (mode === 'layout') return
    if (mode === 'keys') await css('#heart').press('Space')
    else {
      const b = await css('#heart').boundingBox()
      const scratch = [
        [0.23, 0.24],
        [0.48, 0.26],
        [0.76, 0.24],
        [0.77, 0.4],
        [0.5, 0.4],
        [0.18, 0.4],
        [0.25, 0.53],
        [0.72, 0.53],
        [0.5, 0.72],
      ]
      await gesture(scratch.map(([x, y]) => [b.x + b.width * x, b.y + b.height * y]))
    }
    await css('#save').waitFor()
    await p.waitForSelector('.dove')
    if (mode === 'drag') {
      await p.waitForTimeout(900)
      await pic('wings')
      await p.waitForTimeout(1600)
    }
    assert.equal(await css('.dove').count(), 2)
    await pic('perch')
    assert.equal(await css('.revealed .lotus-bloom i').count(), 11)
    assert(await css('#welcome').evaluate((el) => el.classList.contains('unfold')))
    const times = [
      '20270303T070000Z',
      '20270303T150000Z',
      '20270304T073000Z',
      '20270304T093000Z',
      '20270304T143000Z',
    ].map((t) => 'DTSTART:' + t)
    assert.deepEqual(await download(css('#save')), times)
    await p.evaluate(() => window.scrollBy({ top: 64, behavior: 'instant' }))
    if (mode === 'drag') {
      await p.waitForTimeout(620)
      await pic('exit')
    }
    await css('.dove').first().waitFor({ state: 'detached' })
    await p.waitForFunction(() => !document.querySelector('#soundtrack').paused)
    assert(await css('#soundtrack').evaluate((a) => a.loop && a.duration > 0))
    const position = await css('#soundtrack').evaluate((a) => a.currentTime)
    await p.waitForTimeout(200)
    assert(await css('#soundtrack').evaluate((a, t) => a.currentTime > t, position))
    await hit('#music')
    await p.waitForFunction(() => document.querySelector('#soundtrack').paused)
    assert.equal(await css('#music').getAttribute('aria-pressed'), 'false')
    await hit('#music')
    await p.waitForFunction(() => !document.querySelector('#soundtrack').paused)
    await p.waitForFunction(
      () => document.querySelector('#music').getAttribute('aria-pressed') === 'true',
    )
    await hit('#menu')
    await hit('nav a[href="#celebrations"]')
    await p.waitForFunction(
      () => Math.abs(document.querySelector('#celebrations').getBoundingClientRect().top) < 2,
    )
    assert.equal(await css('.event').count(), 5)
    assert.deepEqual(await css('.event').evaluateAll((all) => all.map((n) => n.dataset.theme)), [
      'carnival',
      'cocktail',
      'baraat',
      'wedding',
      'reception',
    ])
    await p
      .locator('#carnival')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }))
    await css('#carnival.entered').waitFor()
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector('#carnival .chapter-page').getBoundingClientRect().top -
            innerHeight * 0.08,
        ) < 3,
    )
    assert((await css('.event .day').last().textContent()).includes('Thursday, 4 March 2027'))
    for (let i = 0; i < 5; i++) assert.deepEqual(await download(css('.event button').nth(i)), [times[i]])
    await jump('#venue')
    assert(
      decodeURIComponent(await css('#map').getAttribute('href')).includes(
        'Seasons Park Resort, Ahmedabad Highway, opposite IIM',
      ),
    )
    await hit('#copy')
    assert((await p.evaluate(() => navigator.clipboard.readText())).includes('Sethji Ki Kundal'))
    await hit('.resort')
    assert(await visible('#viewer'))
    assert(!(await visible('#viewer .next')))
    await p.keyboard.press('Escape')
    await jump('#photos')
    await hit('.gallery .next')
    await hit('.gallery .prev')
    const g = await css('#photos').boundingBox()
    await gesture([0.7, 0.55, 0.35, 0.2].map((x) => [g.x + x * g.width, g.y + g.height * 0.5]))
    assert.equal(await css('.photo[data-slot="0"]').getAttribute('data-index'), '1')
    await hit('#pages button:last-child')
    await p.waitForTimeout(710)
    await pic('album')
    await hit('.photo[data-slot="0"]')
    await hit('#viewer .next')
    assert((await css('#viewer img').getAttribute('src')).endsWith('together-18.jpg'))
    await p.keyboard.press('ArrowLeft')
    await hit('#viewer .close')
    await hit('#menu')
    await hit('nav a[href="#family"]')
    await p.waitForFunction(
      () => Math.abs(document.querySelector('#family').getBoundingClientRect().top) < 3,
    )
    await css('.family-group.shown').first().waitFor()
    assert.equal(await css('#family details, #family summary').count(), 0)
    assert.equal(await css('.family-group').count(), 4)
    assert((await css('#family').textContent()).includes('Tulsija'))
    assert(!(await css('#family').textContent()).includes('Nachani'))
    const dressCodes = await p.evaluate(() =>
      invitation.events.filter((ev) => ev.dress).map((ev) => ev.dress),
    )
    assert.deepEqual(
      await css('.dress').evaluateAll((els) => els.map((el) => el.lastChild.textContent)),
      dressCodes,
    )
    await jump('#reply')
    await jump('#rsvp')
    assert.equal(await css('dialog#rsvp').count(), 0)
    assert.equal(await p.evaluate(() => document.querySelector('form').checkValidity()), false)
    await css('[name=guest]').fill('Test guest')
    await css('[name=count]').fill('2')
    await css('[name=note]').fill('Best wishes!')
    await pic('form')
    await hit('#copy-reply')
    assert((await p.evaluate(() => navigator.clipboard.readText())).includes('2 guests'))
    await hit('[value=no]')
    assert(!(await visible('[name=count]')))
    await hit('form .primary')
    const msg = await p.evaluate(() => window.outgoing)
    assert(msg.startsWith('https://wa.me/'))
    assert(decodeURIComponent(msg).includes('With regrets'))
    await hit('[value=yes]')
    assert(await visible('[name=count]'))
    await hit('[data-step="1"]')
    assert.equal(await css('[name=count]').inputValue(), '3')
    await hit('[data-step="-1"]')
    assert.equal(await css('[name=count]').inputValue(), '2')
    await hit('#menu')
    await hit('#replay')
    assert(await visible('#cover'))
    await p.mouse.click(width / 2, height / 2)
    await css('#cover').waitFor({ state: 'hidden' })
    assert(await visible('#scratch-tip'))
    assert(!(await visible('#save')))
    if (mode === 'drag') {
      const b = await css('#heart').boundingBox()
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
      await p.mouse.down()
      await css('#save').waitFor({ timeout: 2400 })
      await p.mouse.up()
    } else await hit('#scratch-tip')
    assert(await visible('#save'))
    console.log('Interactions passed:', width, mode)
  } finally {
    await ctx.close()
  }
}
;(async () => {
  await new Promise((resolve) => site.listen(0, '127.0.0.1', resolve))
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    for (const size of [
      [320, 568],
      [375, 667],
      [768, 1024],
      [844, 390],
      [640, 360],
      [1024, 768],
      [390, 844, 'drag'],
      [1440, 900, 'drag'],
      [428, 926, 'keys'],
    ]) {
      try {
        await check(browser, ...size.slice(0, 2), size[2] || 'layout')
        console.log('Layout passed:', size[0])
      } catch (e) {
        console.error(size, e)
        process.exitCode = 1
      }
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => site.close())
