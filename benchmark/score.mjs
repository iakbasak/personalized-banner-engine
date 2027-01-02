// Scores what an agent built, without knowing which version of Mavera it worked with.
// Run: node benchmark/score.mjs <task> <repository copy> [<baseline copy, built>]
// The repository copy must be a git repository whose first commit is the state the agent started from.
import { execFileSync, spawnSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, resolve } from 'node:path'
import AxeBuilder from '@axe-core/playwright'
import { chromium } from '@playwright/test'
import { tasks } from './checks.mjs'

const [task, dir, baseline, shots] = process.argv.slice(2)
const { route, checks } = tasks[task]
const sh = (cmd, args, cwd = dir) => spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 1e8 })
const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', maxBuffer: 1e8 })
const result = { task }

// 1. The code
git('add', '-A', '-N')
const first = git('rev-list', '--max-parents=0', 'HEAD').trim()
const added = { tsx: [], css: [] }
let kind = null
for (const line of git('diff', first, '--', 'src').split('\n')) {
  if (line.startsWith('+++')) kind = line.endsWith('tokens.css') ? null : line.endsWith('.tsx') ? 'tsx' : line.endsWith('.css') ? 'css' : null
  else if (line.startsWith('+') && kind) added[kind].push(line.slice(1))
}
const raw = /#[0-9a-f]{3,8}\b(?!\/)|\b(?:rgba?|hsla?|oklch)\(|(?<![\w-])\d*\.?\d+(?:px|rem|em|ms)\b|font-?[wW]eight['"]?:\s*['"]?\d/i
const styled = added.tsx.filter((l) => /style=|^\s*['"]?[\w-]+['"]?:\s*['"`]/.test(l) && !/^\s*\/\//.test(l))
result.rawValues = [...styled, ...added.css.filter((l) => !/@(media|container)|^\s*(\/?\*|\/\/)/.test(l))].filter((l) => raw.test(l)).map((l) => l.trim())
result.inlineStyles = added.tsx.filter((l) => /style=\{/.test(l)).length
result.newCssClasses = [...new Set(added.css.join('\n').match(/\.[a-z][\w-]*(?=[^;]*\{)/g) ?? [])].filter((c) => !git('show', `${first}:src/ds/mavera.css`).includes(c))
// A confirmation drawn by hand, where Mavera has no dialog
result.ownDialog = added.tsx.filter((l) => /confirm\(|<dialog|role="(alert)?dialog"|showModal/.test(l)).length
result.linesAdded = added.tsx.length + added.css.length
result.changedSystem = git('diff', '--name-only', first).split('\n').filter((f) => /^design\/|^scripts\/|\.tokenrails|^tests\//.test(f))

// 2. Does it build, and does the repository's own gate pass?
const build = sh('npm', ['run', 'build'])
result.builds = build.status === 0
result.gate = sh('npm', ['run', 'check']).status === 0
if (!result.builds) result.buildError = (build.stdout + build.stderr).slice(-600)

// 3. The page
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' }
const serve = (root) =>
  new Promise((done) => {
    const s = createServer((q, r) => {
      const f = join(root, 'dist', decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'))
      if (!existsSync(f)) return r.writeHead(404).end()
      r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' })
      createReadStream(f).pipe(r)
    }).listen(0, () => done(s))
  })

/** How a control or a surface looks. Something that matches nothing in Mavera was drawn by hand. */
const looks = () => {
  const visible = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 1 && !e.closest('.sr-only, .skip, svg')
  const out = { controls: {}, surfaces: {} }
  for (const e of document.querySelectorAll('body *')) {
    if (!visible(e)) continue
    const c = getComputedStyle(e)
    const name = `${e.tagName.toLowerCase()}.${e.className || '(no class)'}`
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(e.tagName))
      out.controls[[e.tagName, e.tagName === 'INPUT' ? e.type : '', c.borderRadius, c.fontSize, c.fontWeight, c.borderTopWidth, c.paddingLeft, c.backgroundColor, c.color].join('|')] = name
    // A box with a fill, a border all round or a shadow. Gradients come from the product's shade.
    else if (((c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.borderRadius !== '0px') || (c.borderTopWidth !== '0px' && c.borderLeftWidth !== '0px') || c.boxShadow !== 'none') && !e.getAttribute('style'))
      out.surfaces[[c.backgroundColor, c.borderRadius, c.borderTopWidth, c.boxShadow].join('|')] = name
  }
  return out
}

const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROME ? { executablePath: process.env.PLAYWRIGHT_CHROME } : {})
const open = async (base, hash, viewport) => {
  const page = await (await browser.newContext({ viewport, reducedMotion: 'reduce' })).newPage()
  page.problems = []
  page.on('pageerror', (e) => page.problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && page.problems.push(m.text()))
  await page.goto(`${base}/${hash}`)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(300)
  return page
}
const desktop = { width: 1440, height: 900 }
const phone = { width: 390, height: 844 }

if (result.builds) {
  const s = await serve(dir)
  const b = await serve(baseline)
  const url = `http://localhost:${s.address().port}`
  const was = `http://localhost:${b.address().port}`

  const known = { controls: new Set(), surfaces: new Set() }
  for (const r of ['#/system', '#/store/emma/home', '#/store/emma/lips', '#/store/guest/eyes', '#/admin/overview', '#/admin/cases', '#/admin/copy', '#/admin/preview']) {
    const p = await open(was, r, desktop)
    const add = async () => {
      const l = await p.evaluate(looks)
      for (const k in known) for (const x of Object.keys(l[k])) known[k].add(x)
    }
    await add()
    // Open what can be opened, so that its states count as Mavera's too
    for (const sel of ['.filter-btn', '.filter-panel__types button', '.variant summary', '.variant__summary', '.fseg button:nth-child(2)', '.choice__chip', '.switch input']) {
      const e = p.locator(sel).first()
      if ((await e.count()) && (await e.isVisible())) await e.click({ timeout: 1000 }).catch(() => {})
      await add()
    }
    await p.close()
  }

  const page = await open(url, route, desktop)
  result.opens = (await page.locator('h1').count()) > 0 && (await page.evaluate((r) => location.hash === r, route))
  result.checks = {}
  for (const [name, sel, min = 1, max = Infinity] of checks) {
    const n = await page.locator(sel).evaluateAll((es) => es.filter((e) => e.checkVisibility() && !e.closest('.mini, .mini-cat, .admin__nav, .demobar')).length)
    result.checks[name] = n >= min && n <= max ? true : `found ${n}`
  }
  const l = await page.evaluate(looks)
  result.handMadeControls = Object.entries(l.controls).filter(([k]) => !known.controls.has(k)).map(([k, v]) => `${v} ${k}`)
  result.handMadeSurfaces = Object.entries(l.surfaces).filter(([k]) => !known.surfaces.has(k)).map(([k, v]) => `${v} ${k}`)
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.ptable__btn').analyze()
  result.axe = violations.map((v) => `${v.id} (${v.nodes.length})`)
  result.consoleErrors = page.problems
  if (shots) {
    mkdirSync(shots, { recursive: true })
    await page.screenshot({ path: resolve(shots, 'desktop.png'), fullPage: true })
  }
  const small = await open(url, route, phone)
  result.sidewaysOnPhone = await small.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  // Words and controls a person can only reach by scrolling a box sideways. Navigation rows do that on purpose.
  result.hiddenOnPhone = await small.evaluate(
    () =>
      [...document.querySelectorAll('main *, .store *')].filter((e) => {
        if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('nav, .demobar, .fseg, .tabs, .hero, .sr-only, svg, [aria-hidden=true]')) return false
        const says = e.matches('button, input, select, textarea, a') || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        const box = e.getBoundingClientRect()
        return says && box.width > 1 && box.right > innerWidth + 1
      }).length,
  )
  if (shots) await small.screenshot({ path: resolve(shots, 'phone.png'), fullPage: true })
  s.close()
  b.close()
}
await browser.close()
console.log(JSON.stringify(result, null, 1))
process.exit(0)
