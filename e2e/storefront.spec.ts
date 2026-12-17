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
