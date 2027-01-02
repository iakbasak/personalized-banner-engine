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
  await expect(page.getByRole('link', { name: 'Bag, 0 products' })).toBeVisible()
  const add = page.locator('.card__add').first()
  await add.focus()
  await add.press('Enter')
  await expect(page.getByRole('link', { name: 'Bag, 1 product', exact: true })).toBeVisible()
  await expect(page.getByRole('status')).toContainText('in your bag')
  // It never sits on or under the decision trace
  const [toast, trace] = [await page.locator('.toast').boundingBox(), await page.locator('.trace').boundingBox()]
  const apart = toast!.y + toast!.height <= trace!.y || trace!.y + trace!.height <= toast!.y
  expect(apart).toBe(true)
  await page.locator('.bundle button').click()
  await expect(page.getByRole('link', { name: 'Bag, 1 product', exact: true })).toBeHidden()
})

test('the home banner adds what it promises, and leads to its product', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.locator('.hero').getByRole('button', { name: 'Add to bag' }).click()
  await expect(page.getByRole('link', { name: 'Bag, 1 product', exact: true })).toBeVisible()
  await page.locator('.slide__chip').first().click()
  await expect(page).toHaveURL(/#\/store\/emma\/p\/lip-velvet-007$/)
})

test('a category banner that says Add to bag adds its product', async ({ page }) => {
  await page.goto('#/store/emma/lips')
  await page.locator('.promo').getByRole('button', { name: 'Add to bag' }).click()
  await expect(page.getByRole('link', { name: 'Bag, 1 product', exact: true })).toBeVisible()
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
  await page.getByRole('link', { name: /^Bag/ }).hover()
  await expect(tip).toHaveText('Bag, 0 products')
  // The pointer can move onto it
  await tip.hover()
  await page.waitForTimeout(300)
  await expect(tip).toBeVisible()
  await page.mouse.move(5, 400)
  await expect(tip).toHaveCount(0)
})

test('a card leads to its product, whose shade changes the pictures and the bag', async ({ page }) => {
  await page.goto('#/store/emma/lips')
  await page.getByRole('link', { name: 'Velvet Matte Gold Lipstick' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Velvet Matte Gold Lipstick')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  expect(await page.evaluate(() => scrollY)).toBe(0)

  const shades = page.getByRole('radio')
  await expect(shades).toHaveCount(8)
  await expect(page.getByRole('radio', { name: 'sold out' })).toHaveCount(2)
  await page.getByRole('radio', { name: '003 Poppy' }).check()
  await expect(page.getByRole('img', { name: 'Velvet Matte Gold Lipstick, 003 Poppy' })).toHaveAttribute('src', /lip-velvet-012--003\.webp/)
  await page.locator('.pdp').getByRole('button', { name: 'Add to bag' }).click()

  await page.getByRole('link', { name: 'Bag, 1 product', exact: true }).click()
  await expect(page.locator('.line-item')).toContainText('003 Poppy')
  await page.getByRole('button', { name: /^Remove/ }).click()
  await expect(page.getByText('Your bag is empty')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('.line-item')).toHaveCount(1)
})

test('a sold-out shade can be seen but not bought, and the list works from the keyboard', async ({ page }) => {
  await page.goto('#/store/emma/p/lip-velvet-012')
  const list = page.getByRole('combobox', { name: 'Shade by name' })
  await list.focus()
  await page.keyboard.press('Enter')
  await page.keyboard.type('fig')
  await expect(page.getByRole('option', { name: /018 Fig/ })).toContainText('Sold out')
  await page.keyboard.press('Enter')
  await expect(list).toHaveText('018 Fig')
  await expect(list).toBeFocused()
  await expect(page.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  await expect(page.getByText('This shade is sold out')).toBeVisible()

  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Home')
  await page.keyboard.press('Escape')
  await expect(list).toHaveText('018 Fig')
})

test('the details stay in view while the pictures scroll', async ({ page, isMobile }) => {
  test.skip(isMobile, 'On a phone the pictures are a row to swipe')
  await page.goto('#/store/emma/p/lip-velvet-012')
  await page.mouse.move(300, 400)
  await page.mouse.wheel(0, 400)
  await expect(page.locator('.pdp').getByRole('button', { name: 'Add to bag' })).toBeInViewport({ ratio: 1 })
})

test('Sort by opens in our own list and sorts', async ({ page }) => {
  await page.goto('#/store/guest/lips')
  await page.getByRole('combobox', { name: 'Sort by:' }).click()
  await page.getByRole('option', { name: 'Price, low to high' }).click()
  await expect(page.locator('.card').first()).toContainText('$10')
  await expect(page.getByRole('listbox')).toHaveCount(0)
})

test('search finds a product by its shade and leads to it', async ({ page }) => {
  await page.goto('#/store/emma/home')
  const search = page.getByRole('button', { name: 'Search' })
  await search.click()
  const field = page.getByRole('textbox', { name: 'Search products or shades' })
  await expect(field).toBeFocused()
  await field.fill('shampoo')
  await expect(page.getByText('Nothing matches')).toBeVisible()
  await field.fill('matte lipstick')
  await expect(page.locator('.search-hit')).toHaveCount(3)
  await page.keyboard.press('Escape')
  await expect(search).toBeFocused()
  await search.click()
  await field.fill('petal')
  await page.locator('.search-hit').first().click()
  await expect(page).toHaveURL(/#\/store\/emma\/p\/face-blush-petal$/)
})

test('the account shows orders and switches personalisation off', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.getByRole('link', { name: 'Account' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hello, Emma')
  await page.getByRole('button', { name: /^Reorder/ }).click()
  await expect(page.getByRole('link', { name: 'Bag, 1 product', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Turn off personalisation' }).click()
  await expect(page.getByText('Suggestions are off')).toBeVisible()
})

test('the shade quiz goes back, keeps the answer and ends in two products', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.getByRole('button', { name: /quiz/i }).click()
  await page.locator('.ask').getByRole('button', { name: 'Lips' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.getByRole('button', { name: 'Back' }).click()
  await expect(page.locator('.ask').getByRole('button', { name: 'Lips' })).toHaveAttribute('aria-pressed', 'true')
  for (const answer of ['Lips', 'Silver', 'A lot', 'Matte']) await page.locator('.ask').getByRole('button', { name: answer }).click()
  await expect(page.locator('.card')).toHaveCount(2)
  await expect(page.locator('.card').first()).toContainText('Black Suede')
})
