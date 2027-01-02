// Compiles design/tokens.json (the Mavera design system's tokens) into
// src/ds/tokens.css, laid out the way the design system page compiles it:
//   :root, [data-theme="<first>"] { colours; shadows }
//   :root { spacing; radius; every other family; --font-<key> }
//   .<style> per type style
// It also writes design/mavera.tokens.json, the same tokens in the shared DTCG format (scripts/dtcg.mjs).
// Run: node scripts/build-tokens.mjs [out.css] [out.tokens.json]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { toDtcg } from './dtcg.mjs'

const root = resolve(dirname(new URL(import.meta.url).pathname), '..')
const tokens = JSON.parse(readFileSync(resolve(root, 'design/tokens.json'), 'utf8'))
const out = resolve(root, process.argv[2] ?? 'src/ds/tokens.css')

const theme = tokens.color.themes[0].id
const val = (v) => (typeof v === 'string' ? v : v[theme])
const ref = (v) => v.replace(/^\{(.+)\}$/, 'var(--$1)')

const lines = [`/* ${tokens.name} — generated from tokens.json */`, `:root, [data-theme="${theme}"] {`]
for (const t of tokens.color.tokens) lines.push(`  --${t.name}: ${ref(val(t.value))};`)
for (const t of tokens.shadow?.tokens ?? []) lines.push(`  --${t.name}: ${val(t.value)};`)
lines.push('}', ':root {')
const skip = new Set(['name', 'version', 'meta', 'color', 'type', 'shadow'])
for (const [family, body] of Object.entries(tokens)) {
  if (skip.has(family) || !body?.tokens) continue
  for (const t of body.tokens) lines.push(`  --${t.name}: ${t.value};`)
}
for (const [key, stack] of Object.entries(tokens.type.families)) lines.push(`  --font-${key}: ${stack};`)
lines.push('}')

const px = (v) => (typeof v === 'number' ? `${v}px` : v)
for (const g of tokens.type.groups)
  for (const s of g.styles) {
    const decl = [`font-family: var(--font-${s.family ?? g.family})`, `font-size: ${px(s.fontSize)}`]
    if (s.lineHeight) decl.push(`line-height: ${px(s.lineHeight)}`)
    if (s.fontWeight) decl.push(`font-weight: ${s.fontWeight}`)
    if (s.letterSpacing) decl.push(`letter-spacing: ${s.letterSpacing}`)
    lines.push(`.${s.name} { ${decl.join('; ')}; }`)
  }

mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, lines.join('\n') + '\n')
console.log(`tokens.css: ${lines.length} lines → ${out}`)

const dtcg = toDtcg(tokens)
const shared = resolve(root, process.argv[3] ?? (process.argv[2] ? `${out}.tokens.json` : 'design/mavera.tokens.json'))
writeFileSync(shared, JSON.stringify(dtcg.file, null, 2) + '\n')
console.log(`mavera.tokens.json: ${dtcg.kept} of ${dtcg.total} tokens in the DTCG format`)
