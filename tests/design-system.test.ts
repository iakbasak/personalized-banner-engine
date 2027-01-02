import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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

describe('tokens in the shared DTCG format', () => {
  const shared = read('design/mavera.tokens.json')
  const file = JSON.parse(shared)

  it('mavera.tokens.json is compiled from tokens.json and not edited by hand', () => {
    const dir = mkdtempSync(join(tmpdir(), 'dtcg-'))
    execFileSync('node', ['scripts/build-tokens.mjs', join(dir, 'tokens.css'), join(dir, 'out.tokens.json')])
    expect(shared).toBe(read(join(dir, 'out.tokens.json')))
  })

  it('every token is in it, or named as one the format cannot say', () => {
    for (const [family, body] of families) for (const t of body.tokens) expect(!!file[family.replace('zIndex', 'z-index')]?.[t.name] || file.$description.includes(t.name), t.name).toBe(true)
  })

  it('every token has a type, a complete value, and aliases that resolve', () => {
    for (const [group, list] of Object.entries(file).filter(([k]) => !k.startsWith('$')) as [string, Record<string, { $type: string; $value: unknown }>][])
      for (const [name, token] of Object.entries(list)) {
        expect(token.$type, name).toBeTruthy()
        expect(JSON.stringify(token.$value), `${group}.${name}`).not.toMatch(/null|NaN/)
        for (const [, g, n] of JSON.stringify(token.$value).matchAll(/"\{([\w-]+)\.([\w-]+)\}"/g)) expect(file[g]?.[n], `${name} → ${g}.${n}`).toBeDefined()
      }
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

  it('has a guideline for 33 components', () => {
    expect(components.length).toBe(33)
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

describe('made for AI', () => {
  const run = (script: string, ...args: string[]) => {
    try {
      return { ok: true, out: execFileSync('node', [script, ...args], { encoding: 'utf8' }) }
    } catch (e) {
      return { ok: false, out: String((e as { stdout?: string }).stdout) }
    }
  }
  const registry = JSON.parse(read('design/components.json')) as Record<string, { files?: string[]; class?: string; props?: Record<string, string[]> }>
  const skills = readdirSync('.claude/skills').map((name) => ({ name, path: `.claude/skills/${name}/SKILL.md` }))
  const recipes = readdirSync('design/recipes').map((f) => `design/recipes/${f}`)

  it('every guideline is complete and no page draws a component by hand', () => {
    expect(run('scripts/check-components.mjs')).toMatchObject({ ok: true })
  })

  it('the component check catches hand-made copies and ignores text and look-alike names', () => {
    const dir = mkdtempSync('src/.planted-')
    try {
      const bad = `${dir}/Bad.tsx`
      writeFileSync(bad, '<a className="btn btn--quiet">Go</a>\n<b className={`pill pill--${s}`}>Live</b>\n<section className={open ? "panel" : "x"} />\n')
      const result = run('scripts/check-components.mjs', bad)
      expect(result.ok).toBe(false)
      for (const name of ['Button', 'StatusPill', 'Panel']) expect(result.out).toContain(`hand-made ${name}`)

      const good = `${dir}/Good.tsx`
      writeFileSync(good, '<p className="side-panel pillar">a panel with a pill</p>\n')
      expect(run('scripts/check-components.mjs', good).ok).toBe(true)
    } finally {
      rmSync(dir, { recursive: true })
    }
  })

  it('every contrast ratio the system promises is true', () => {
    expect(run('scripts/check-contrast.mjs')).toMatchObject({ ok: true })
  })

  it('INDEX.md and the props in the guidelines are generated, not edited by hand', () => {
    const out = mkdtempSync(join(tmpdir(), 'index-'))
    execFileSync('node', ['scripts/build-index.mjs', out])
    expect(read('public/llms.txt'), 'llms.txt: run npm run index').toBe(read(join(out, 'llms.txt')))
    for (const f of ['INDEX.md', ...readdirSync('design/components').map((g) => `components/${g}`)]) expect(read(`design/${f}`), `${f}: run npm run index`).toBe(read(join(out, f)))
  })

  it('the registry points to files and classes that exist', () => {
    const code = readdirSync('src', { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => read(`src/${f}`))
      .join('\n')
    for (const [name, c] of Object.entries(registry)) {
      for (const f of c.files ?? []) expect(existsSync(f), `${name}: ${f}`).toBe(true)
      if (c.class) expect(code, `${name}: ${c.class}`).toMatch(new RegExp(`["\`' ]${c.class}["\`' ]`))
    }
  })

  it('every component is a React file, and every example uses components and props that exist', () => {
    const text = (f: string) => read(f).replace(/\/\*[\s\S]*?\*\//g, '')
    for (const name of readdirSync('design/components')) {
      const guide = read(`design/components/${name}`)
      const own = Object.values(registry).filter((c) => (c as { usage: string }).usage.endsWith(`/${name}`))
      if (name !== 'PreviewPane.md') expect(own.length && own.every((c) => c.files?.length), `${name} has no React file`).toBeTruthy()
      const examples = [...guide.matchAll(/```tsx\n([\s\S]*?)```/g)].map((m) => m[1])
      expect(examples.length, `${name} has no example under "In code"`).toBeGreaterThan(0)
      checkExample(name, examples.join('\n'))
    }
    for (const [name, c] of Object.entries(registry)) checkExample(name, (c as { example?: string }).example ?? '')

    /** Each <Component prop=…>: the component is registered, and its file declares the prop. */
    function checkExample(where: string, tsx: string) {
      for (const [, name, rest] of tsx.matchAll(/<([A-Z]\w+)((?:[^<>{}]|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\})*)/g)) {
        expect(registry[name]?.files, `${where}: <${name}> is not in components.json`).toBeDefined()
        if (read(registry[name].files![0]).includes('ComponentProps')) continue // Takes every prop of the HTML element
        const props = rest.replace(/\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|"[^"]*"/g, '=').matchAll(/([a-zA-Z]+)==/g)
        for (const [, prop] of props) expect(text(registry[name].files![0]), `${where}: <${name}> has no prop ${prop}`).toMatch(new RegExp(`\\b${prop}\\b`))
      }
    }
  })

  it('the Button and StatusPill guidelines explain every variant', () => {
    for (const name of ['Button', 'StatusPill']) {
      const guide = read(`design/components/${name}.md`)
      for (const v of Object.values(registry[name].props!).flat()) expect(guide, `${name}: ${v}`).toContain(`\`${v}\``)
    }
  })

  it.each(skills)('$name has a name, a description that fits, and no dead paths', ({ name, path }) => {
    const md = read(path)
    expect(md).toContain(`\nname: ${name}\n`)
    const description = md.match(/^description: (.+)$/m)?.[1] ?? ''
    expect(description.length).toBeGreaterThan(80)
    expect(description.length).toBeLessThanOrEqual(1024)
    expect(read('AGENTS.md')).toContain(path)
  })

  it('every path named in AGENTS.md, the skills and the recipes exists', () => {
    for (const file of ['AGENTS.md', ...skills.map((s) => s.path), ...recipes]) {
      const named = [...read(file).matchAll(/`((?:src|design|scripts)\/[\w./-]+|[A-Z]+\.md)`/g)].map((m) => m[1])
      expect(
        named.filter((p) => !existsSync(p)),
        file,
      ).toEqual([])
    }
  })

  it('every recipe is listed, says what to avoid', () => {
    const list = read('design/recipes/README.md')
    for (const f of recipes.filter((r) => !r.endsWith('README.md'))) {
      expect(list, f).toContain(`(${f.split('/').pop()})`)
      expect(read(f), f).toContain('**Avoid**')
    }
  })
})
