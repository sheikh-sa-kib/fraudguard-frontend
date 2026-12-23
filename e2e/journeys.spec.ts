import { expect, test as base, type Page } from '@playwright/test'

/** Every test also fails on console errors and uncaught exceptions. */
const test = base.extend<{ page: Page }>({
  page: async ({ page }, provide) => {
    const problems: string[] = []
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()))
    page.on('pageerror', (error) => problems.push(String(error)))
    await provide(page)
    expect(problems).toEqual([])
  },
})

const heading = (page: Page, name: string | RegExp) => page.getByRole('heading', { level: 1, name })

test('sample video: review, refresh mid-check, report, citation, evidence', async ({ page }) => {
  await page.goto('/checks/new')
  await page.getByRole('button', { name: 'Video with an old announcement' }).click()
  await expect(page.getByRole('heading', { name: 'Your video' })).toBeVisible()
  await expect(page.getByText(/KB, 00:12/)).toBeVisible()
  await page.getByRole('button', { name: 'Start verification' }).dblclick()
  await expect(heading(page, 'Verification in progress')).toBeVisible()
  const url = page.url()
  await page.reload()
  expect(page.url()).toBe(url)
  await expect(page.getByText('Tram rides are free starting this Friday.')).toBeVisible({ timeout: 10_000 })
  await expect(page).toHaveURL(/\/reports\/tram$/, { timeout: 20_000 })
  await expect(page.getByLabel('Verdict').getByText('Misleading')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Media authenticity: Inconclusive' })).toBeVisible()
  await expect(page.getByText('No longer online', { exact: true })).toBeVisible()
  await page.getByLabel('Verdict').getByRole('link', { name: 'Source 2' }).click()
  await expect(page.locator('#source-2')).toBeFocused()
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: /Free tram day/ }).click()])
  await expect(popup.getByText(/fictional source/)).toBeVisible()
  await page.goto('/history')
  await expect(page.getByRole('link', { name: 'Free tram rides start this Friday' })).toHaveCount(2)
})

test('own content never gets a verdict in demo mode', async ({ page }) => {
  await page.goto('/')
  const input = page.getByLabel('Link or claim to check')
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await input.fill('The moon is made of cheese')
  await expect(page.getByText('Checking this as text.')).toBeVisible()
  await page.getByRole('button', { name: 'Verify' }).click()
  await expect(page.getByText(/Live checking isn’t connected yet/)).toBeVisible()
  expect(page.url()).not.toContain('cheese')
  await page.getByRole('button', { name: 'Run a sample' }).click()
  await expect(page).toHaveURL(/\/reports\/eclipse$/, { timeout: 20_000 })
})

test('drafts stay separate and tabs work from the keyboard', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByLabel('Article or social post link').fill('not a link')
  await page.getByRole('button', { name: 'Check now' }).click()
  await expect(page.getByRole('alert')).toContainText('web link')
  await page.getByRole('tab', { name: 'Link' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Text' })).toBeFocused()
  await page.getByLabel('Claim or message').fill('আগামী রবিবার থেকে\nসব স্কুল বন্ধ')
  await page.getByRole('link', { name: 'New check' }).click()
  await expect(page.getByLabel('Claim or message')).toHaveValue('আগামী রবিবার থেকে\nসব স্কুল বন্ধ')
  await page.getByRole('tab', { name: 'Link' }).click()
  await expect(page.getByLabel('Article or social post link')).toHaveValue('not a link')
})

test('files: unsupported, oversized, damaged, replace, remove', async ({ page }) => {
  await page.goto('/checks/new')
  await page.getByRole('tab', { name: 'Upload media' }).click()
  const input = page.getByLabel('Choose a file to check')
  await input.setInputFiles({ name: 'a.exe', mimeType: 'application/x-msdownload', buffer: Buffer.from('x') })
  await expect(page.getByRole('alert')).toContainText('supported')
  await input.setInputFiles({ name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(21 * 1024 * 1024) })
  await expect(page.getByRole('alert')).toContainText('larger than 20 MB')
  await input.setInputFiles({ name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not an image') })
  await expect(page.getByRole('alert')).toContainText('damaged')
  await expect(page.getByRole('button', { name: 'Start verification' })).toBeDisabled()
  await page.getByLabel('Choose a replacement file').setInputFiles('public/demo/waterfall.webp')
  await expect(page.getByRole('img', { name: 'Preview of waterfall.webp' })).toBeVisible()
  await page.getByLabel(/Claim accuracy/).uncheck()
  await page.getByLabel(/Media authenticity/).uncheck()
  await expect(page.getByText('Choose at least one check.')).toBeVisible()
  await page.getByLabel(/Media authenticity/).check()
  await page.getByRole('button', { name: 'Start verification' }).click()
  await expect(page.getByText(/Live checking isn’t connected yet/)).toBeVisible()
  await page.getByRole('button', { name: 'Remove waterfall.webp' }).click()
  await expect(page.getByText('Drop a file here')).toBeVisible()
})

test('cancel and failure are not verdicts', async ({ page }) => {
  await page.goto('/checks/new')
  await page.getByRole('button', { name: 'Bangla message' }).click()
  await page.getByRole('button', { name: 'Cancel check' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel check' }).click()
  await expect(heading(page, 'Check cancelled')).toBeVisible()
  await page.goto('/checks/new')
  await page.getByRole('button', { name: 'Link that can’t be read' }).click()
  await expect(heading(page, 'We couldn’t finish this check')).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText(/says nothing about whether the claim is true/)).toBeVisible()
})

test('save, undo and saved list agree', async ({ page }) => {
  await page.goto('/reports/bridge')
  const save = page.getByRole('button', { name: /^Save/ })
  await save.click()
  await expect(save).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Saved' }).click()
  const row = page.getByRole('listitem').filter({ hasText: 'river bridge' })
  await row.getByRole('button').click()
  await expect(row).toHaveCount(0)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(row).toHaveCount(1)
})

test('history filters survive a visit to a report', async ({ page }) => {
  await page.goto('/history')
  await page.getByRole('combobox', { name: 'Verdict' }).click()
  await page.getByRole('option', { name: 'False' }).click()
  await expect(page.getByText('2 checks')).toBeVisible()
  await page.getByRole('link', { name: 'This waterfall flows uphill' }).click()
  await expect(heading(page, 'This waterfall flows uphill')).toBeVisible()
  await page.goBack()
  await expect(page.getByRole('combobox', { name: 'Verdict' })).toHaveText('False')
  await page.getByLabel('Search').fill('zzz')
  await expect(page.getByText('No checks match')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByText('8 checks')).toBeVisible()
})

test('private and missing records', async ({ page }) => {
  await page.goto('/explore/concert')
  await expect(page.getByText('This report is private')).toBeVisible()
  await page.goto('/reports/nope')
  await expect(page.getByText('We couldn’t find that')).toBeVisible()
  await page.goto('/checks/nope')
  await expect(page.getByText('We couldn’t find that')).toBeVisible()
  await page.goto('/nope')
  await expect(heading(page, 'This page doesn’t exist')).toBeVisible()
})

test('phone: menu drawer, Escape and filter sheet', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/dashboard')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'History' }).click()
  await expect(heading(page, 'History')).toBeVisible()
  await page.getByRole('button', { name: 'Filters' }).click()
  const type = page.getByRole('dialog').getByRole('combobox', { name: 'Type' })
  await type.click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('listbox')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toBeVisible()
  await type.click()
  await page.getByRole('option', { name: 'Audio' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Show 1 check' }).click()
  await expect(page.getByText('1 check', { exact: true })).toBeVisible()
})

for (const width of [320, 390, 768, 1280, 1440]) {
  test(`no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    for (const path of ['/', '/explore', '/how-it-works', '/dashboard', '/checks/new', '/reports/tram', '/reports/schools', '/checks/seed-blocked', '/history', '/saved', '/settings', '/help']) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(extra, path).toBe(0)
    }
  })
}

test('reduced motion setting applies and persists', async ({ page }) => {
  await page.goto('/settings')
  await page.getByLabel('Reduce motion').check()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced')
})

for (const width of [320, 390, 768, 1366, 1440]) {
  test(`verify card keeps its size when switching tabs at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 })
    await page.goto('/dashboard')
    const card = page.getByRole('region', { name: 'What would you like to verify?' })
    const heights = []
    for (const name of ['Link', 'Text', 'Upload media']) {
      await page.getByRole('tab', { name }).click()
      heights.push((await card.boundingBox())!.height)
    }
    expect(new Set(heights).size, heights.join(', ')).toBe(1)
  })
}

test('home attach button and logo link', async ({ page }) => {
  await page.goto('/')
  const chooser = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Upload an image, video, audio file or PDF' }).click()
  await (await chooser).setFiles('public/demo/waterfall.webp')
  await expect(page.getByRole('heading', { name: 'Your image' })).toBeVisible()
  await page.getByRole('link', { name: 'FraudGuard' }).click()
  await expect(heading(page, 'What did the post leave out?')).toBeVisible()
})

test('dropdown works with the keyboard and closes on outside click', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 480 }) // Short enough to scroll.
  await page.goto('/history')
  const verdict = page.getByRole('combobox', { name: 'Verdict' })
  const list = page.getByRole('listbox', { name: 'Verdict' })
  await verdict.focus()
  await page.keyboard.press('ArrowDown')
  await expect(list).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator(`[id="${await verdict.getAttribute('aria-activedescendant')}"]`)).toHaveText('Verified')
  await page.keyboard.type('mis')
  await page.keyboard.press('Enter')
  await expect(verdict).toHaveText('Misleading')
  await expect(verdict).toBeFocused()
  await expect(list).toHaveCount(0)

  await verdict.click()
  await expect(page.getByRole('option', { name: 'Misleading' })).toHaveAttribute('aria-selected', 'true')
  await page.getByRole('heading', { name: 'History' }).click()
  await expect(list).toHaveCount(0)
  await verdict.click()
  await verdict.click()
  await expect(list).toHaveCount(0)

  await verdict.click()
  await page.evaluate(() => window.dispatchEvent(new Event('scroll')))
  await expect(list).toBeVisible()
  await page.mouse.move(900, 400)
  await page.mouse.wheel(0, 200)
  await expect(list).toHaveCount(0)
})

for (const width of [390, 768, 1009, 1100, 1366, 1440]) {
  test(`dropdowns line up with their fields at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/history')
    if (width < 768) await page.getByRole('button', { name: 'Filters' }).click()
    for (const name of ['Verdict', 'Type', 'Status', 'Date']) {
      const field = page.getByRole('combobox', { name })
      await field.click()
      const list = page.getByRole('listbox', { name })
      await expect(list).toBeVisible()
      await page.waitForTimeout(350)
      const [a, b] = [(await field.boundingBox())!, (await list.boundingBox())!]
      expect(Math.abs(a.x - b.x) + Math.abs(a.width - b.width), name).toBeLessThan(1)
      expect(await list.evaluate((node) => node.scrollHeight - node.clientHeight), `${name} scrolls`).toBe(0)
      expect(await list.evaluate((node) => [...node.querySelectorAll('.truncate')].filter((text) => text.scrollWidth > text.clientWidth).length), `${name} is cut off`).toBe(0)
      await page.keyboard.press('Escape')
      await expect(list).toHaveCount(0)
    }
  })
}

test('custom dates: pick a range, keyboard, cancel', async ({ page }) => {
  await page.goto('/history')
  const field = page.getByRole('combobox', { name: 'Date' })
  const calendar = page.getByRole('dialog', { name: 'Choose dates' })
  const open = async () => {
    await field.click()
    await page.getByRole('option', { name: 'Custom dates' }).click()
    await expect(calendar).toBeVisible()
  }
  await open()
  await page.keyboard.press('Escape')
  await expect(calendar).toHaveCount(0)
  await expect(field).toBeFocused()
  await expect(field).toHaveText('Any date')

  await open()
  await calendar.getByRole('button', { name: 'Previous month' }).click()
  await calendar.getByRole('gridcell').getByText('20', { exact: true }).click()
  await expect(calendar.getByText('Pick an end date')).toBeVisible()
  await calendar.getByRole('gridcell').getByText('10', { exact: true }).click()
  await calendar.getByRole('button', { name: 'Apply' }).click()
  await expect(field).toHaveText(/10.*20/)

  await open()
  await page.keyboard.press('PageDown')
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowLeft')
  await expect(calendar).toBeVisible()
  await page.getByRole('heading', { name: 'History' }).click()
  await expect(calendar).toHaveCount(0)
  await expect(field).toHaveText(/10.*20/)
})

test('sidebar collapses to icons and stays that way', async ({ page }) => {
  await page.goto('/dashboard')
  const side = page.locator('aside')
  await page.getByRole('button', { name: 'Hide sidebar' }).click()
  await expect.poll(async () => (await side.boundingBox())!.width).toBe(76)
  await page.reload()
  expect((await side.boundingBox())!.width).toBe(76)
  await side.getByRole('link', { name: 'History' }).click()
  await expect(heading(page, 'History')).toBeVisible()
  await page.getByRole('button', { name: 'Show sidebar' }).click()
  await expect.poll(async () => (await side.boundingBox())!.width).toBe(244)
})

for (const width of [1366, 2049, 2560]) {
  test(`app pages fill the panel at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    for (const path of ['/dashboard', '/checks/new', '/history', '/reports/tram', '/saved', '/settings', '/help']) {
      await page.goto(path)
      await expect(page.locator('h1')).toBeVisible()
      const box = (await page.locator('main > div > *').first().boundingBox())!
      const side = (await page.locator('aside').boundingBox())!
      expect(box.x - (side.x + side.width), `${path} left`).toBeLessThan(60)
      expect(width - (box.x + box.width), `${path} right`).toBeLessThan(60)
    }
  })
}

test('shared/found photo: drag, keyboard, link, and no overlap on short screens', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 600 })
  await page.goto('/')
  const slider = page.getByRole('slider', { name: 'Compare what people shared with what we found' })
  await expect(slider).toHaveValue('50')
  const box = (await slider.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.62)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.62, { steps: 5 })
  await page.mouse.up()
  const dragged = Number(await slider.inputValue())
  expect(dragged).toBeGreaterThan(75)
  await page.keyboard.press('ArrowLeft')
  expect(Number(await slider.inputValue())).toBeCloseTo(dragged - 5, 1)

  const link = page.getByRole('link', { name: 'See the evidence' })
  const source = page.getByText('Current tram fares')
  await expect(source).toBeVisible()
  const [above, below] = [(await link.boundingBox())!, (await source.boundingBox())!]
  expect(below.y).toBeGreaterThanOrEqual(above.y + above.height)
  await expect(page.getByLabel('Link or claim to check')).toBeInViewport({ ratio: 1 })
  await page.goto('/')
  await expect(slider).toHaveValue('50')
  await link.click()
  await expect(page).toHaveURL(/\/explore\/tram$/)
})

for (const [width, height] of [[390, 844], [1366, 600], [1920, 1080]]) {
  test(`the photo fills the first screen, then the check screen does, at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const photo = page.getByText('What people shared').first().locator('xpath=ancestor::*[contains(@class,"bg-night")][1]')
    await expect(photo).toBeVisible()
    expect((await photo.boundingBox())!.height).toBeGreaterThanOrEqual(height)
    await expect(page.getByRole('banner').getByRole('link', { name: 'FraudGuard' })).toBeVisible()
    const title = page.getByRole('heading', { level: 1 })
    const screen = title.locator('xpath=ancestor::*[contains(@class,"sticky")][1]')
    const scrollTo = (screens: number) => page.evaluate((n) => window.scrollTo({ top: n * innerHeight, behavior: 'instant' }), screens)
    for (const at of [1.32, 1.42]) {
      await scrollTo(at)
      await expect(page.getByLabel('Link or claim to check')).toBeInViewport({ ratio: 1 })
      const box = (await screen.boundingBox())!
      expect(Math.abs(box.y)).toBeLessThan(2)
      expect(box.height).toBeGreaterThanOrEqual(height)
    }
    await scrollTo(2.5)
    await expect(title).not.toBeInViewport()
  })
}

test('the arrow on the photo scrolls to the check screen and fades out', async ({ page }) => {
  await page.goto('/')
  const cue = page.getByRole('button', { name: 'Scroll down' })
  await cue.click()
  await expect(page.getByRole('slider')).not.toBeInViewport()
  await expect(page.getByLabel('Link or claim to check')).toBeInViewport({ ratio: 1 })
  await expect(cue).toHaveCSS('opacity', '0')
})

/** Names, addresses and file formats that stay in English. */
const STAYS_ENGLISH = /FraudGuard|English|\bEN\b|https?:\/\/\S+|[\w-]+\.(mp3|mp4|webp|pdf)|\b(PNG|JPG|WebP|MP4|WebM|MOV|MP3|WAV|M4A|OGG|PDF)\b/g

for (const path of [
  '/', '/explore', '/explore/tram', '/explore/waterfall', '/how-it-works', '/demo/evidence/tram/fares', '/nowhere',
  '/dashboard', '/checks/new', '/checks/seed-blocked', '/history', '/saved', '/settings', '/reports/concert', '/reports/schools', '/reports/library',
])
  test(`Bangla: nothing is left in English on ${path}`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('language', 'bn'))
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.skeleton')).toHaveCount(0)
    const words = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('[aria-label],[title],[placeholder],[alt],[aria-valuetext]')].flatMap((node) =>
        ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'].map((name) => node.getAttribute(name) ?? ''),
      )
      return [document.title, document.body.textContent ?? '', ...labels].join('\n')
    })
    expect(words.replace(STAYS_ENGLISH, '').match(/[A-Za-z][A-Za-z ’]*|\{\w+\}/g) ?? []).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })

test('switches language, keeps what was typed, and remembers the choice', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Link or claim to check').fill('আগামী রবিবার স্কুল বন্ধ')
  // Typing brings the form into view. A click while the page is still gliding there could miss.
  await page.waitForFunction(async () => {
    const before = scrollY
    await new Promise((done) => setTimeout(done, 200))
    return before > innerHeight && scrollY === before
  })
  await page.getByRole('button', { name: 'বাংলা' }).click()
  await expect(heading(page, 'পোস্টে কী বলা হয়নি?')).toBeVisible()
  await expect(page.getByLabel('যাচাইয়ের লিংক বা দাবি')).toHaveValue('আগামী রবিবার স্কুল বন্ধ')
  await expect(page.getByRole('button', { name: 'বাংলা' })).toBeFocused()
  await expect(page.getByRole('button', { name: 'বাংলা' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByText('সেটি ছিল ২০২৪ সালের জুনে, মাত্র এক দিন')).toBeVisible()
  await page.reload()
  await expect(heading(page, 'পোস্টে কী বলা হয়নি?')).toBeVisible()
  await page.getByRole('button', { name: 'English' }).click()
  await expect(heading(page, 'What did the post leave out?')).toBeVisible()
})

test('Bangla: a sample runs from start to report', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('language', 'bn'))
  await page.goto('/checks/new')
  await page.getByRole('button', { name: 'পুরোনো ঘোষণার ভিডিও' }).click()
  await page.getByRole('button', { name: 'যাচাই শুরু করুন' }).click()
  await expect(heading(page, 'যাচাই চলছে')).toBeVisible()
  await expect(page).toHaveURL(/\/reports\/tram$/, { timeout: 25_000 })
  await expect(heading(page, 'এই শুক্রবার থেকে ট্রামে চড়া ফ্রি')).toBeVisible({ timeout: 25_000 })
})

for (const path of ['/', '/explore/tram']) {
  test(`on phones both sides of the photo use the full width, one above the other: ${path}`, async ({ page }) => {
    for (const [width, height] of [[320, 568], [390, 844], [740, 360]]) {
      await page.setViewportSize({ width, height })
      await page.goto(path)
      const shared = page.getByText('What people shared').first()
      const found = page.getByText('What we found').first()
      await expect(found).toBeVisible()
      await expect(page.getByRole('slider')).toHaveCount(0)
      const [above, below] = [(await shared.boundingBox())!, (await found.boundingBox())!]
      expect(Math.abs(above.x - below.x)).toBeLessThan(2)
      expect(below.y).toBeGreaterThan(above.y + 60)
      if (path === '/') await expect(page.getByRole('link', { name: 'See the evidence' })).toBeInViewport({ ratio: 1 })
    }
  })
}

test('the browser tab shows the logo', async ({ page }) => {
  await page.goto('/')
  for (const rel of ['icon', 'apple-touch-icon']) {
    const href = await page.locator(`link[rel="${rel}"]`).getAttribute('href')
    const size = await page.evaluate(async (src) => {
      const image = new Image()
      image.src = src!
      await image.decode()
      return image.naturalWidth
    }, href)
    expect(size, rel).toBeGreaterThan(0)
  }
})

test('switching language never blanks the page or moves it', async ({ page }) => {
  await page.goto('/')
  const slider = page.getByRole('slider')
  await expect(slider).toHaveValue('50')
  await slider.focus()
  await page.keyboard.press('ArrowRight')
  await page.evaluate(() => {
    window.scrollTo(0, 120)
    const seen = { skeletons: 0, headings: 0 }
    Object.assign(window, { seen })
    const look = () => {
      if (document.querySelector('.skeleton')) seen.skeletons++
      if (!document.querySelector('h1')) seen.headings++
      requestAnimationFrame(look)
    }
    look()
  })
  await page.getByRole('button', { name: 'বাংলা' }).evaluate((button: HTMLElement) => button.click())
  await expect(heading(page, 'পোস্টে কী বলা হয়নি?')).toBeVisible({ timeout: 25_000 })
  await expect(page.getByText('সর্বশেষ ফ্যাক্ট-চেক')).toBeVisible()
  await expect(slider).toHaveValue('55')
  expect(await page.evaluate(() => (window as unknown as { seen: object }).seen)).toEqual({ skeletons: 0, headings: 0 })
  expect(await page.evaluate(() => scrollY)).toBe(120)
})

test('"How it works" stays in place while its steps change', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 })
  await page.goto('/')
  const title = page.getByRole('heading', { name: 'How it works' })
  const active = page.locator('li[data-active=true] h3')
  const goTo = (screens: number) =>
    page.evaluate((n) => {
      const top = document.querySelector('section[aria-labelledby=how]')!.getBoundingClientRect().top + scrollY
      scrollTo(0, top + n * innerHeight)
    }, screens)
  // The steps are pinned once their sample has loaded.
  await expect(active).toBeAttached()
  await goTo(0.1)
  await expect(active).toContainText('Add what you saw')
  const before = await title.boundingBox()
  await goTo(1.4)
  await expect(active).toContainText('We look for evidence')
  await goTo(2.5)
  await expect(active).toContainText('Read the sources yourself')
  expect(Math.abs((await title.boundingBox())!.y - before!.y)).toBeLessThan(2)
})

test('reduced motion: nothing is pinned or hidden on the home page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1366, height: 800 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Read the sources yourself' })).toBeAttached()
  await expect(page.locator('li[data-active]')).toHaveCount(0)
  await page.getByRole('heading', { name: 'Read the sources yourself' }).scrollIntoViewIfNeeded()
  await expect(page.getByRole('heading', { name: 'Read the sources yourself' })).toBeInViewport()
})

test('Bangla: a missing report is explained in Bangla', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('language', 'bn'))
  await page.goto('/explore/no-such-report')
  await expect(page.getByRole('heading', { name: 'এটি খুঁজে পাওয়া যায়নি' })).toBeVisible()
})

for (const [path, name] of [
  ['/', 'home'],
  ['/explore', 'explore'],
  ['/explore/tram', 'public-report'],
  ['/how-it-works', 'guide'],
  ['/demo/evidence/tram/fares', 'evidence'],
  ['/dashboard', 'dashboard'],
  ['/checks/new', 'new-check'],
  ['/checks/seed-blocked', 'progress'],
  ['/reports/tram', 'report'],
  ['/history', 'history'],
  ['/saved', 'saved'],
  ['/settings', 'settings'],
  ['/help', 'help'],
]) {
  test(`slow connection: ${path} shows its own skeleton before any script arrives`, async ({ page }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/*.js', async (route) => {
      await held
      await route.continue()
    })
    await page.goto(path, { waitUntil: 'commit' })
    const skeleton = page.locator(`[data-skeleton="${name}"]`)
    await expect(skeleton).toBeVisible()
    await expect(skeleton).toHaveAttribute('role', 'status')
    await expect(skeleton).toContainText('Loading')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    release()
    await expect(skeleton).toHaveCount(0)
    await expect(page.locator('h1').first()).toBeVisible()
  })
}

test('slow connection: opening a page shows its skeleton, then the page', async ({ page }) => {
  await page.goto('/dashboard')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await page.route('**/assets/History-*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 900))
    await route.continue()
  })
  await page.getByRole('link', { name: 'History', exact: true }).first().click()
  await expect(page.locator('[data-skeleton="history"]')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'History' })).toBeVisible()
  await expect(page.locator('[data-skeleton]')).toHaveCount(0)
})

test('slow connection: the wait is announced in Bangla', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('language', 'bn'))
  await page.route('**/*.js', () => {})
  await page.goto('/explore', { waitUntil: 'commit' })
  await expect(page.locator('[data-skeleton] .sr-only')).toHaveText('লোড হচ্ছে')
  await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
})

for (const path of ['/', '/explore', '/dashboard', '/history', '/settings']) {
  test(`switching language moves nothing on ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 600 })
    await page.goto(path)
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    const places = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('h1, h2, input:not([type=file]), main img, [role=group], [role=radiogroup]')]
          .map((item) => [item, item.getBoundingClientRect()] as const)
          .filter(([, box]) => box.width && box.bottom < innerHeight)
          .map(([item, box]) => ({ what: item.tagName, top: box.top, left: box.left, size: getComputedStyle(item).fontSize })),
      )
    // Photos and lists slide into place first.
    await page.waitForTimeout(1000)
    const before = await places()
    await page.getByText('বাংলা', { exact: true }).first().click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
    await page.waitForTimeout(900)
    const after = await places()
    expect(after.length).toBe(before.length)
    before.forEach((item, index) => {
      expect(after[index].size).toBe(item.size)
      expect(Math.abs(after[index].top - item.top), `${item.what} ${index} top`).toBeLessThanOrEqual(1.5)
      expect(Math.abs(after[index].left - item.left), `${item.what} ${index} left`).toBeLessThanOrEqual(1.5)
    })
  })
}

test('the water in "How it works" runs, and stays still with reduced motion', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('li[data-active=true]')).toBeAttached()
  await page.locator('#how').scrollIntoViewIfNeeded()
  const water = page.locator('canvas[data-water]')
  await expect(water).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  await expect(page.locator('#how ~ ol, section[aria-labelledby=how] img').first()).toBeAttached()
  await page.locator('#how').scrollIntoViewIfNeeded()
  await expect(water).toHaveCount(0)
})

test('a fast scroll still plays the photo story point by point, while it stays on screen', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 600 })
  await page.goto('/')
  await expect(page.locator('li[data-active=true]')).toBeAttached()
  // Jump to the end of the section and note when each line has appeared.
  const times = await page.evaluate(async () => {
    const story = document.querySelector<HTMLElement>('section[aria-labelledby=two-answers]')!
    const lines = [...story.querySelectorAll('dt > div, dd > div')]
    const seen: number[] = []
    window.scrollTo({ top: story.offsetTop + story.offsetHeight - innerHeight, behavior: 'instant' })
    const start = performance.now()
    while (seen.filter(Boolean).length < lines.length && performance.now() - start < 9000) {
      await new Promise(requestAnimationFrame)
      lines.forEach((line, index) => {
        if (!seen[index] && Number(getComputedStyle(line).opacity) > 0.9) seen[index] = performance.now() - start
      })
    }
    return seen
  })
  await expect(page.getByRole('heading', { name: 'A real photo can still tell a false story' })).toBeInViewport()
  expect(times).toHaveLength(6)
  // The answers start together with the text on the left.
  expect(times[0]).toBeLessThan(1000)
  times.slice(1).forEach((time, index) => expect(time - times[index]).toBeGreaterThan(100))
})

for (const [path, width, height] of [['/', 1366, 600], ['/', 390, 844], ['/explore', 1366, 600]] as const) {
  test(`closing links wait to be seen, then appear one by one: ${path} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto(path)
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
    await page.waitForTimeout(800)
    // Scroll there at a normal speed and note when each link has appeared, and whether the list was on screen.
    const seen = await page.evaluate(async () => {
      const list = document.querySelector('footer nav')!
      const links = [...list.children]
      const found: { time: number; visible: boolean }[] = []
      const start = performance.now()
      const from = Math.max(0, list.getBoundingClientRect().top + scrollY - innerHeight * 2)
      window.scrollTo({ top: from, behavior: 'instant' })
      while (found.filter(Boolean).length < links.length && performance.now() - start < 12000) {
        await new Promise(requestAnimationFrame)
        window.scrollBy({ top: 25, behavior: 'instant' })
        links.forEach((link, index) => {
          if (found[index] || Number(getComputedStyle(link).opacity) < 0.5) return
          const box = link.getBoundingClientRect()
          found[index] = { time: performance.now() - start, visible: box.top >= 0 && box.bottom <= innerHeight }
        })
      }
      return found
    })
    expect(seen).toHaveLength(3)
    expect(seen.every(({ visible }) => visible)).toBe(true)
    expect(seen[1].time - seen[0].time).toBeGreaterThan(250)
    expect(seen[2].time - seen[1].time).toBeGreaterThan(250)

    // Scrolling back up takes them away again, last one first.
    const gone = await page.evaluate(async () => {
      const links = [...document.querySelectorAll('footer nav > *')]
      const left: { time: number; onScreen: boolean }[] = []
      const start = performance.now()
      while (left.filter(Boolean).length < links.length && performance.now() - start < 12000) {
        await new Promise(requestAnimationFrame)
        window.scrollBy({ top: -8, behavior: 'instant' })
        links.forEach((link, index) => {
          if (left[index] || Number(getComputedStyle(link).opacity) > 0.5) return
          left[index] = { time: performance.now() - start, onScreen: link.getBoundingClientRect().top < innerHeight }
        })
      }
      return left
    })
    expect(gone[1].time - gone[2].time).toBeGreaterThan(120)
    expect(gone[0].time - gone[1].time).toBeGreaterThan(120)
    // Where the screen isn't held still, they also slide off its bottom edge in that order.
    if (path === '/' && width > 1000) expect(gone.every(({ onScreen }) => onScreen)).toBe(true)
  })
}

test('the closing statement arrives word by word beside its links, and leaves the same way', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 600 })
  await page.goto('/')
  await expect(page.locator('li[data-active=true]')).toBeAttached()
  const opacities = () =>
    page.evaluate(() => {
      const read = (selector: string) => [...document.querySelectorAll(selector)].map((item) => Number(getComputedStyle(item).opacity))
      return { words: read('footer p > span'), links: read('footer nav > *') }
    })
  // Down and back up without stopping: words and links are half there at the same moments.
  const halfway = await page.evaluate(async () => {
    const read = (selector: string) => [...document.querySelectorAll(selector)].map((item) => Number(getComputedStyle(item).opacity))
    const found: { words: number[]; links: number[] }[] = []
    const footer = document.querySelector('footer')!
    window.scrollTo({ top: footer.offsetTop - innerHeight, behavior: 'instant' })
    for (const by of [7, -7]) {
      for (let frame = 0; frame < 500; frame++) {
        await new Promise(requestAnimationFrame)
        window.scrollBy({ top: by, behavior: 'instant' })
        const now = { words: read('footer p > span'), links: read('footer nav > *') }
        if (by < 0 ? now.links[2] === 0 && now.links[1] < 1 : now.links[1] > 0) {
          found.push(now)
          break
        }
      }
      if (by > 0) {
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
        await new Promise((done) => setTimeout(done, 2800))
      }
    }
    return found
  })
  expect(halfway).toHaveLength(2)
  for (const { words, links } of halfway) {
    expect(words[0]).toBe(1)
    expect(words.at(-1)).toBeLessThan(0.3)
    expect(links[0]).toBeGreaterThan(0.9)
    expect(links[2]).toBe(0)
  }
  await page.waitForTimeout(2800)
  const rest = await opacities()
  expect([...rest.words, ...rest.links].every((value) => value === 1)).toBe(true)
})

for (const [width, height] of [[1366, 600], [390, 844]] as const) {
  test(`wherever scrolling stops, nothing stays half shown at ${width}px`, async ({ page }) => {
    test.setTimeout(60_000)
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('[data-skeleton]')).toHaveCount(0)
    await page.waitForTimeout(800)
    const stuck = await page.evaluate(async () => {
      const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
      const top = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().top + scrollY
      const story = top('section[aria-labelledby=two-answers]')
      const end = top('footer')
      const parts = [
        { selector: 'section h1, section form', stops: [0.7, 0.9, 1.15].map((n) => n * innerHeight) },
        { selector: 'section[aria-labelledby=two-answers] :is(p > span, .rise, dl > div)', stops: [-0.45, 0.1, 0.5].map((n) => story + n * innerHeight) },
        { selector: 'footer :is(p > span, .rise)', stops: [-0.4, 0.1, 0.6].map((n) => end + n * innerHeight) },
      ]
      const opacity = (item: Element) => {
        let value = 1
        for (let at: Element | null = item; at; at = at.parentElement) value *= Number(getComputedStyle(at).opacity)
        return value
      }
      const found: string[] = []
      for (const { selector, stops } of parts)
        for (const from of [-1, 1])
          for (const stop of stops) {
            // Arrive from above and from below, a little at a time.
            for (let left = 12; left >= 0; left--) {
              window.scrollTo({ top: stop + from * left * 15, behavior: 'instant' })
              await new Promise(requestAnimationFrame)
            }
            await wait(400)
            for (let tries = 0; tries < 40; tries++) {
              const hidden = [...document.querySelectorAll(selector)].filter((item) => {
                const box = item.getBoundingClientRect()
                return box.top < innerHeight * 0.75 && box.bottom > 0 && opacity(item) < 0.99
              })
              if (!hidden.length) break
              if (tries === 39) found.push(`${selector} at ${Math.round(stop)}: ${hidden.map((item) => item.textContent).join(' | ')}`)
              await wait(200)
            }
          }
      return found
    })
    expect(stuck).toEqual([])
  })
}

for (const width of [320, 390]) {
  test(`phone at ${width}px: the site menu works and nothing on the home page is cut off`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 })
    await page.goto('/')
    // The link on the photo and the hint in the box fit.
    const link = (await page.getByRole('link', { name: 'See the evidence' }).first().boundingBox())!
    expect(link.x + link.width).toBeLessThanOrEqual(width)
    const box = page.getByLabel('Link or claim to check')
    expect(
      await box.evaluate((input: HTMLInputElement) => {
        const pen = document.createElement('canvas').getContext('2d')!
        pen.font = getComputedStyle(input).font
        return input.clientWidth - pen.measureText(input.placeholder).width
      }),
    ).toBeGreaterThan(0)

    await page.getByRole('button', { name: 'Menu' }).click()
    const menu = page.getByRole('dialog')
    await menu.getByRole('button', { name: 'বাংলা' }).click()
    await expect(menu.getByRole('link', { name: 'ড্যাশবোর্ড' })).toBeVisible()
    await menu.getByRole('button', { name: 'English' }).click()
    await menu.getByRole('link', { name: 'Fact-checks' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(heading(page, 'Fact-checks')).toBeVisible()
  })
}

test('the mouse wheel glides instead of jumping, and stops for reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 600 })
  await page.goto('/')
  await expect(page.locator('li[data-active=true]')).toBeAttached()
  await page.mouse.move(600, 500)
  const steps = () =>
    page.evaluate(async () => {
      const seen = [scrollY]
      for (const start = performance.now(); performance.now() - start < 1200; ) {
        await new Promise(requestAnimationFrame)
        if (scrollY !== seen.at(-1)) seen.push(scrollY)
      }
      return seen
    })
  const moving = steps()
  await page.waitForTimeout(100)
  await page.mouse.wheel(0, 240)
  const glide = await moving
  expect(glide.length).toBeGreaterThan(6)
  expect(glide.at(-1)).toBeCloseTo(240, 0)

  // Leaving in the middle of a glide starts the next page at its top.
  await page.mouse.wheel(0, 600)
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('header a[href="/explore"]')!.click())
  await expect(heading(page, 'Fact-checks')).toBeVisible()
  await page.waitForTimeout(700)
  expect(await page.evaluate(() => scrollY)).toBe(0)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.mouse.wheel(0, 240)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(240)
})
