import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear())
})

test('switching a case off changes what every shopper sees', async ({ page }) => {
  await page.goto('#/admin/preview')
  const emmaOnLips = page.getByRole('button', { name: /Open Emma on Lips/ })
  await expect(emmaOnLips).toHaveAccessibleName(/Tried on, didn’t buy/)

  await page.getByRole('navigation', { name: 'Admin' }).getByRole('button', { name: 'Cases' }).click()
  await page.locator('label.switch').click()
  await page.getByRole('navigation', { name: 'Admin' }).getByRole('button', { name: 'Preview' }).click()
  await expect(emmaOnLips).not.toHaveAccessibleName(/Tried on, didn’t buy/)
})

test('a draft that fails a check cannot go live until it is fixed', async ({ page }) => {
  await page.goto('#/admin/copy')
  const draft = page.locator('.variant.is-pending')
  const approve = draft.getByRole('button', { name: 'Approve and go live' })
  await expect(approve).toBeDisabled()

  await draft.getByLabel(/Headline/).fill('Petal ile bahar yanaklarında')
  await draft.getByLabel(/Body/).fill('Petal yanaklarına ipeksi, katmanlanabilir bir renk katar.')
  await expect(approve).toBeEnabled()
  await approve.click()
  await expect(page.locator('.variant.is-pending')).toHaveCount(0)
})

test('live copy is read-only and changes only through a new draft', async ({ page }) => {
  await page.goto('#/admin/copy')
  const live = page.locator('.variant.is-approved').first()
  await live.locator('.variant__summary').click()
  await expect(live.getByLabel(/Headline/)).toHaveAttribute('readonly', '')

  await live.getByRole('button', { name: 'Edit as a new draft' }).click()
  await expect(page.locator('.variant.is-pending')).toHaveCount(2)
  await expect(page.locator('.variant.is-approved').first()).toBeVisible()
})

test('the copy library can be searched', async ({ page }) => {
  await page.goto('#/admin/copy')
  await page.getByRole('searchbox', { name: 'Search copy sets' }).fill('blush')
  await expect(page.locator('.case-list__count')).toHaveText(/of 58 copy sets/)
  await page.getByRole('searchbox', { name: 'Search copy sets' }).fill('no such product')
  await expect(page.getByText('No copy sets match')).toBeVisible()
})

test('comparison bars explain themselves on keyboard focus', async ({ page }) => {
  await page.goto('#/admin/overview')
  await page.locator('.bars').first().focus()
  await expect(page.getByRole('tooltip').first()).toBeVisible()
  await expect(page.getByRole('tooltip').first()).toContainText('the holdout')
})

test('on a phone every table row stands on its own, with the column names as labels', async ({ page, isMobile }) => {
  test.skip(!isMobile)
  await page.goto('#/admin/overview')
  const table = page.getByRole('table').last()
  const row = table.getByRole('row').nth(1)
  await expect(row.getByRole('rowheader')).toBeVisible()
  const label = await row
    .getByRole('cell')
    .first()
    .evaluate((td) => getComputedStyle(td, '::before').content)
  expect(label).toBe('"Impressions"')
  expect(await table.evaluate((t) => t.scrollWidth - t.clientWidth)).toBeLessThanOrEqual(0)
})
