import { expect, test } from '@playwright/test'

test('the design system page is built from the real tokens and components', async ({ page }) => {
  await page.goto('#/store/emma/home')
  await page.getByRole('button', { name: 'Design system' }).click()
  await expect(page).toHaveURL(/#\/system/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Mavera design system')

  // Numbers come from design/tokens.json and design/components, not from copy
  await expect(page.locator('.kpi').filter({ hasText: 'Tokens' })).toContainText('241')
  await expect(page.locator('.kpi').filter({ hasText: 'Components' })).toContainText('30')

  // Every colour token is shown once, with its usage note
  await expect(page.locator('.sg-swatch')).toHaveCount(52)
  await expect(page.locator('.sg-swatch').filter({ has: page.locator('.sg-swatch__name', { hasText: /^info-soft$/ }) })).toContainText('Auto pill background')

  // Every component links to its guideline
  await expect(page.locator('.sg-components li')).toHaveCount(30)
  await expect(page.getByRole('link', { name: 'VariantCard' })).toHaveAttribute('href', /design\/components\/VariantCard\.md$/)

  // Specimens are live
  const chips = page.getByRole('group', { name: 'Show on' })
  await chips.getByRole('checkbox', { name: 'Eyes' }).click()
  await expect(chips.getByRole('checkbox', { name: 'Eyes' })).toBeChecked()
})
