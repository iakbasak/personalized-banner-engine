import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const routes = [
  '#/store/emma/home',
  '#/store/olivia/eyes',
  '#/store/ava/lips',
  ...['p/lip-velvet-012', 'p/eye-mascara-vol', 'bag', 'account', 'quiz'].map((p) => `#/store/emma/${p}`),
  '#/admin/overview',
  '#/admin/preview',
  '#/admin/cases',
  '#/admin/copy',
  '#/system',
  ...[
    'colour',
    'typography',
    'space-and-shape',
    'voice',
    'button',
    'datatable',
    'formfield',
    'personalisedbanner',
    'siteheader',
    'previewpane',
    'select',
    'shadepicker',
    'accordion',
    'lineitem',
    'quizquestion',
    'searchpanel',
  ].map((p) => `#/system/${p}`),
]

for (const route of routes) {
  test(`${route} has no WCAG A or AA violations`, async ({ page }) => {
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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

for (const width of [760, 860, 1100])
  test(`nothing scrolls sideways at ${width}px`, async ({ page, isMobile }) => {
    test.skip(isMobile)
    await page.setViewportSize({ width, height: 900 })
    for (const route of routes) {
      await page.goto(route)
      await page.waitForLoadState('networkidle')
      // The chart measures its panel after the first paint
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: route }).toBeLessThanOrEqual(0)
    }
  })
