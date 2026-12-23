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
  await expect(heading(page, 'Check before you share.')).toBeVisible()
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
