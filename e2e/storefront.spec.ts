import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear())
})

test('each shopper gets the banner for their moment', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await expect(page.locator('.hero')).toContainText('007 Bold Red is still waiting')

  await page.locator('.shoppers').getByRole('button', { name: 'Olivia' }).click()
  await expect(page).toHaveURL(/#\/store\/olivia\/eyes/)
  await expect(page.locator('.promo')).toContainText('other half')
  await expect(page.locator('.promo img[src*="eye-palette-dusk"]').first()).toBeVisible()
})

test('a category banner never repeats its product in the grid', async ({ page }) => {
  await page.goto('#/store/emma/lips')
  await expect(page.locator('.promo img[src*="lip-velvet-007"]').first()).toBeVisible()
  await expect(page.locator('.grid .card img[src*="lip-velvet-007"]')).toHaveCount(0)
})

test('"Why am I seeing this?" explains the signal and offers an opt-out', async ({ page }) => {
  await page.goto('#/store/olivia/eyes')
  await page.locator('.promo').getByRole('button', { name: 'Why am I seeing this?' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Volume Mascara')
  await dialog.getByRole('button', { name: /Turn off personalisation/i }).click()
  await expect(page.locator('.promo')).toHaveCount(0)
})

test('a shopper without consent gets the editorial banner', async ({ page }) => {
  await page.goto('#/store/ava/home')
  await expect(page.locator('.hero')).toContainText('Velvet Matte collection')
})

test('Add to bag works from a card and from the routine, and the header counts it', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await expect(page.getByRole('button', { name: 'Bag, 0 products' })).toBeVisible()
  const add = page.locator('.card__add').first()
  await add.focus()
  await add.press('Enter')
  await expect(page.getByRole('button', { name: 'Bag, 1 product', exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toContainText('in your bag')
  // It never sits on or under the decision trace
  const [toast, trace] = [await page.locator('.toast').boundingBox(), await page.locator('.trace').boundingBox()]
  const apart = toast!.y + toast!.height <= trace!.y || trace!.y + trace!.height <= toast!.y
  expect(apart).toBe(true)
  await page.locator('.bundle button').click()
  await expect(page.getByRole('button', { name: 'Bag, 1 product', exact: true })).toBeHidden()
})

test('the home banner adds what it promises, and leads to its product’s category', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.locator('.hero').getByRole('button', { name: 'Add to bag' }).click()
  await expect(page.getByRole('button', { name: 'Bag, 1 product', exact: true })).toBeVisible()
  await page.locator('.slide__chip').first().click()
  await expect(page).toHaveURL(/#\/store\/emma\/lips$/)
})

test('a category banner that says Add to bag adds its product', async ({ page }) => {
  await page.goto('#/store/emma/lips')
  await page.locator('.promo').getByRole('button', { name: 'Add to bag' }).click()
  await expect(page.getByRole('button', { name: 'Bag, 1 product', exact: true })).toBeVisible()
})

test('a filter with no match says so and can be cleared', async ({ page }) => {
  await page.goto('#/store/guest/eyes')
  await page.locator('.filter-btn').click()
  await page.getByRole('button', { name: 'Mascara', exact: true }).click()
  await page.getByRole('checkbox').check()
  const empty = page.locator('.empty-state')
  await empty.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.locator('.card').first()).toBeVisible()
  await expect(empty).toBeHidden()
})

test('an icon button names itself to the keyboard and the mouse', async ({ page, isMobile }) => {
  await page.goto('#/store/emma/lips')
  const tip = page.getByRole('tooltip')
  await page.getByRole('link', { name: 'Mavera', exact: true }).focus()
  const search = page.getByRole('button', { name: 'Search' })
  for (let i = 0; i < 12 && !(await search.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab')
  await expect(tip).toHaveText('Search')
  const box = (await tip.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
  await expect(search).toBeFocused()

  if (isMobile) return
  await page.getByRole('button', { name: /^Bag/ }).hover()
  await expect(tip).toHaveText('Bag, 0 products')
  // The pointer can move onto it
  await tip.hover()
  await page.waitForTimeout(300)
  await expect(tip).toBeVisible()
  await page.mouse.move(5, 400)
  await expect(tip).toHaveCount(0)
})
