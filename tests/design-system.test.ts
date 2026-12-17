import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const read = (f: string) => readFileSync(f, 'utf8')
const tokens = JSON.parse(read('design/tokens.json'))
const families = Object.entries(tokens).filter(([, v]) => (v as { tokens?: unknown }).tokens) as [string, { tokens: { name: string; value: unknown; usage?: string }[] }][]
const all = families.flatMap(([, f]) => f.tokens)
const tokensCss = read('src/ds/tokens.css')
const stylesheet = read('src/ds/mavera.css')
const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** Custom properties set inline at runtime, not tokens: the banner gradient and the style guide's swatch colour. */
const RUNTIME = ['bn-deep', 'bn-glow', 'sg-colour']

const checkTokens = (file: string) => {
  try {
    return { ok: true, out: execFileSync('node', ['scripts/check-tokens.mjs', file], { encoding: 'utf8' }) }
  } catch (e) {
    return { ok: false, out: String((e as { stdout?: string }).stdout) }
  }
}

describe('tokens', () => {
  it('every token has a name, a value and a usage note', () => {
    for (const t of all) {
      expect(t.name, JSON.stringify(t)).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
      expect(t.value, t.name).toBeDefined()
      expect(t.usage?.trim().length, `${t.name} has no usage note`).toBeGreaterThan(0)
    }
  })

  it('names are unique', () => {
    const names = all.map((t) => t.name)
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })

  it('every alias points to a token that exists', () => {
    const names = new Set(all.map((t) => t.name))
    for (const t of all) if (typeof t.value === 'string' && /^\{.+\}$/.test(t.value)) expect(names.has(t.value.slice(1, -1)), `${t.name} → ${t.value}`).toBe(true)
  })

  it('tokens.css is compiled from tokens.json and not edited by hand', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'tokens-')), 'tokens.css')
    execFileSync('node', ['scripts/build-tokens.mjs', out])
    expect(tokensCss).toBe(read(out))
  })
})

describe('stylesheet', () => {
  it('uses only custom properties that exist', () => {
    const defined = new Set([...(tokensCss + stylesheet).matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1].slice(2)))
    const used = new Set([...strip(stylesheet).matchAll(/var\(--([a-z0-9-]+)/g)].map((m) => m[1]))
    expect([...used].filter((u) => !defined.has(u) && !RUNTIME.includes(u))).toEqual([])
  })

  it('passes the token check', () => {
    expect(checkTokens('src/ds/mavera.css').ok).toBe(true)
  })

  it('the token check catches raw values and ignores token names and URLs', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lint-'))
    const bad = join(dir, 'bad.css')
    writeFileSync(bad, '.a { color: #fff; width: 28px; transition: opacity 200ms; font-weight: 600; }\n')
    const result = checkTokens(bad)
    expect(result.ok).toBe(false)
    expect(result.out).toMatch(/hex colour/)
    expect(result.out).toMatch(/raw length, time or angle/)
    expect(result.out).toMatch(/raw font weight/)

    const good = join(dir, 'good.css')
    writeFileSync(good, '.a { color: var(--flag-gb-red); background: url(data:image/png;base64,AAAA); width: calc(100% - var(--space-4)); }\n@media (max-width: 820px) { .a { flex: 1; } }\n')
    expect(checkTokens(good).ok).toBe(true)
  })
})

describe('documentation', () => {
  const components = readdirSync('design/components')
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''))
  const designMd = read('DESIGN.md')
  const brandBook = read('design/README.md')

  it('has a guideline for 30 components', () => {
    expect(components.length).toBe(30)
  })

  it.each(components)('%s has a guideline with a title, and is listed in DESIGN.md and the brand book', (name) => {
    expect(read(`design/components/${name}.md`).startsWith(`# ${name}`)).toBe(true)
    expect(designMd).toContain(name)
    expect(brandBook).toContain(name)
  })

  it('DESIGN.md states the real number of tokens', () => {
    expect(designMd).toContain(`**${all.length}** tokens in ${families.length} families`)
  })
})
