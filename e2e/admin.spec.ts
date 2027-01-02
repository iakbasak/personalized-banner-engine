import AxeBuilder from '@axe-core/playwright'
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

test('a rejected draft is deleted only after a yes', async ({ page }) => {
  await page.goto('#/admin/copy')
  await page.locator('.variant.is-pending').getByRole('button', { name: 'Reject' }).click()
  const rejected = page.locator('.variant.is-rejected')
  await rejected.locator('.variant__summary').click()
  const ask = rejected.getByRole('button', { name: 'Delete draft' })

  await ask.click()
  const dialog = page.getByRole('dialog', { name: 'Delete this draft?' })
  await expect(dialog.getByRole('button', { name: 'Keep draft' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(ask).toBeFocused()
  await expect(rejected).toHaveCount(1)

  await ask.click()
  const { violations } = await new AxeBuilder({ page }).include('.dialog').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await dialog.getByRole('button', { name: 'Delete draft' }).click()
  await expect(rejected).toHaveCount(0)
  await expect(page.locator('.toasts')).toHaveText('Draft deleted')
  await expect(page.getByRole('group', { name: 'Variants' })).toBeFocused()
})

test('taking copy offline can be undone, and the message leaves by itself', async ({ page }) => {
  await page.clock.install()
  await page.goto('#/admin/copy')
  const live = page.locator('.variant.is-approved').first()
  await live.locator('.variant__summary').click()
  const count = await page.locator('.variant.is-approved').count()
  await live.getByRole('button', { name: 'Take offline' }).click()
  await expect(page.locator('.variant.is-approved')).toHaveCount(count - 1)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(page.locator('.variant.is-approved')).toHaveCount(count)
  await expect(page.locator('.toast')).toHaveCount(0)

  await page.locator('.variant.is-approved').first().getByRole('button', { name: 'Take offline' }).click()
  await page.mouse.move(0, 0)
  // It waits while someone is on it
  await page.getByRole('button', { name: 'Undo' }).focus()
  await page.clock.runFor(30_000)
  await expect(page.locator('.toast')).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).blur()
  await page.clock.runFor(10_500)
  await expect(page.locator('.toast')).toHaveCount(0)
})

test('resetting the demo asks first', async ({ page }) => {
  await page.goto('#/admin/cases')
  await page.locator('label.switch').click()
  const reset = page.getByRole('banner').getByRole('button', { name: 'Reset demo' })
  await reset.click()
  await page.getByRole('button', { name: 'Keep my changes' }).click()
  await expect(reset).toBeFocused()
  await reset.click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reset demo' }).click()
  await expect(reset).toHaveCount(0)
  await expect(page.locator('.toasts')).toHaveText('The demo is back to its start')
})

test('a field says how to fix its value, and the last good one stays in use', async ({ page }) => {
  await page.goto('#/admin/cases')
  const days = page.getByLabel('Don’t repeat for')
  const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('mv.rules')!).find((r: { id: string }) => r.id === 'tried_not_bought').cooldownDays)
  await days.fill('200')
  // Nothing while typing
  await expect(days).toHaveAttribute('aria-invalid', 'false')
  await days.blur()
  await expect(days).toHaveAccessibleDescription(/Use 0 to 90 days\./)
  expect(await stored()).toBe(7)
  const { violations } = await new AxeBuilder({ page }).include('.editor').analyze()
  expect(violations.map((v) => v.id)).toEqual([])

  await days.fill('20')
  await expect(page.getByText('Use 0 to 90 days.')).toHaveCount(0)
  expect(await stored()).toBe(20)

  // What was typed for one case doesn't follow to the next
  await days.fill('')
  await days.blur()
  await expect(page.getByText('Use 0 to 90 days.')).toBeVisible()
  await page.getByRole('navigation', { name: 'Cases by priority' }).getByRole('button', { name: 'Running low' }).click()
  await expect(page.getByText('Use 0 to 90 days.')).toHaveCount(0)
  await expect(days).toHaveValue('10')
})

test('a headline over its limit says by how much', async ({ page }) => {
  await page.goto('#/admin/copy')
  const draft = page.locator('.variant.is-pending').first()
  const headline = draft.getByLabel(/Headline/)
  await headline.fill('x'.repeat(43))
  await headline.blur()
  await expect(draft.getByText('1 character too long. Shorten it to 42.')).toBeVisible()
  await expect(draft.getByRole('button', { name: 'Approve and go live' })).toBeDisabled()
  await headline.fill('')
  await expect(draft.getByText('Write a headline.')).toBeVisible()
})

test('the action menu works with the keyboard, and its actions can be undone or ask first', async ({ page }) => {
  await page.goto('#/admin/cases')
  const list = page.getByRole('navigation', { name: 'Cases by priority' })
  await list.getByRole('button', { name: 'Running low' }).click()
  const toggle = page.getByRole('button', { name: 'More actions for Running low' })
  const item = (name: string) => page.getByRole('menuitem', { name })

  await toggle.focus()
  await page.keyboard.press('ArrowUp')
  await expect(item('Reset this case')).toBeFocused()
  await expect(item('Reset this case')).toHaveAttribute('aria-disabled', 'true')
  await page.keyboard.press('ArrowDown')
  await expect(item('Move up')).toBeFocused()
  const { violations } = await new AxeBuilder({ page }).include('.menu').analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  const box = (await page.getByRole('menu').boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await expect(toggle).toBeFocused()

  await page.keyboard.press('Enter')
  await page.keyboard.press('Enter')
  await expect(list.getByRole('listitem').first()).toContainText('Running low')
  await expect(page.locator('.toasts')).toContainText('Running low is now number 1')
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(list.getByRole('listitem').first()).toContainText('Tried on')

  await page.getByLabel('Don’t repeat for').fill('20')
  await toggle.click()
  await item('Reset this case').click()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await toggle.click()
  await item('Reset this case').click()
  await page.getByRole('dialog', { name: 'Reset this case?' }).getByRole('button', { name: 'Reset case' }).click()
  await expect(page.getByLabel('Don’t repeat for')).toHaveValue('10')
})

test('a select in the case editor changes the layout', async ({ page }) => {
  await page.goto('#/admin/cases')
  const layout = page.getByRole('combobox', { name: 'Banner layout' })
  const before = await layout.textContent()
  await layout.click()
  await page.getByRole('option', { selected: false }).first().click()
  await expect(layout).not.toHaveText(before!)
})
