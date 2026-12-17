import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const routes = ['#/store/emma/home', '#/store/olivia/eyes', '#/store/ava/lips', '#/admin/overview', '#/admin/preview', '#/admin/cases', '#/admin/copy', '#/system']

for (const route of routes) {
  test(`${route} has no WCAG A or AA violations`, async ({ page }) => {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      // Scaled-down storefront thumbnails in the admin are pictures (aria-hidden, some faded on purpose).
      // The storefront they show is checked on its own routes.
      .exclude('.ptable__btn .mini')
      .exclude('.ptable__btn .mini-cat')
      .analyze()
    expect(violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([])
  })

  test(`${route} fits the screen without sideways scrolling`, async ({ page }) => {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })
}
