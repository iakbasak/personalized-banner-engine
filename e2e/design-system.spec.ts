import { expect, test, type Page } from '@playwright/test'

const openMenu = async (page: Page, isMobile: boolean) => {
  if (isMobile) await page.getByRole('button', { name: 'Menu', exact: true }).click()
}

test('the introduction counts the real tokens and components', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.getByRole('button', { name: 'Design system' }).click()
  await expect(page).toHaveURL(/#\/system/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mavera design system')

  // Numbers come from design/tokens.json and design/components, not from copy
  await expect(page.locator('.kpi').filter({ hasText: 'Tokens' })).toContainText('251')
  await expect(page.locator('.kpi').filter({ hasText: 'Components' })).toContainText('42')
  await expect(page.locator('.sg-components li')).toHaveCount(42)
})

test('the colour page shows every colour once, with its usage note', async ({ page }) => {
  await page.goto('#/system/colour')
  await expect(page.locator('.sg-swatch')).toHaveCount(55)
  await expect(page.locator('.sg-swatch').filter({ has: page.locator('.sg-swatch__name', { hasText: /^info-soft$/ }) })).toContainText('Auto pill background')
  await expect(page.getByRole('heading', { name: 'Do and don’t' })).toBeVisible()
})

test('the menu finds a component by another name and opens its page at the top', async ({ page, isMobile }) => {
  await page.goto('#/system/button/rules')
  await openMenu(page, isMobile)
  await page.getByLabel('Search the design system').fill('modal')
  await page.getByRole('navigation', { name: 'Components' }).getByRole('link').click()
  await expect(page).toHaveURL(/#\/system\/confirmdialog$/)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('the menu stays in place, and On this page follows the reading', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A phone folds the menu and has no right column')
  await page.goto('#/system/button')
  const toc = page.getByRole('navigation', { name: 'On this page' })
  const top = await page.locator('.docs__side').evaluate((e) => e.getBoundingClientRect().top)
  await toc.getByRole('link', { name: 'In code' }).click()
  await expect(toc.getByRole('link', { name: 'In code' })).toHaveAttribute('aria-current', 'location')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500)
  expect(await page.locator('.docs__side').evaluate((e) => e.getBoundingClientRect().top)).toBe(top)
})

test('a component page has a live example, its rules, and copies as Markdown', async ({ page, context, browserName }) => {
  if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('#/system/choicechips')
  const chips = page.getByRole('group', { name: 'Show on' })
  await chips.getByRole('checkbox', { name: 'Eyes' }).click()
  await expect(chips.getByRole('checkbox', { name: 'Eyes' })).toBeChecked()
  await expect(page.locator('.docs-rules li')).toHaveCount(5)

  await page.getByRole('button', { name: 'Copy as Markdown' }).click()
  await expect(page.getByText('ChoiceChips copied as Markdown')).toBeVisible()
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toMatch(/^# ChoiceChips\n/)
  expect(copied).toContain("### Don't")
})

test('every page opens without an error', async ({ page, isMobile }) => {
  test.skip(isMobile)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('#/system')
  await expect(page.locator('.docs__menu a')).toHaveCount(49)
  const links = await page.locator('.docs__menu a').evaluateAll((all) => all.map((a) => a.getAttribute('href')!))
  for (const href of links) {
    await page.goto(href)
    await expect(page.locator('.docs-head h1')).toBeVisible()
  }
  expect(errors).toEqual([])
})
