// Recalculates every contrast ratio the system promises and fails when a colour change breaks one.
// Two sources: design/contrast.json (every text and ground pair in use) and the ratios written in the usage notes.
import { read } from './guidelines.mjs'

const tokens = Object.fromEntries(JSON.parse(read('design/tokens.json')).color.tokens.map((t) => [t.name, t]))
const hex = (name) => {
  if (!tokens[name]) throw new Error(`design/contrast.json names a colour that doesn't exist: ${name}`)
  const v = tokens[name].value
  return v.startsWith('{') ? hex(v.slice(1, -1)) : v
}
const luminance = (h) => {
  if (!/^#[0-9a-f]{6}$/i.test(h)) throw new Error(`can't measure ${h}: use an opaque hex colour`)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(hex(a)), luminance(hex(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const problems = []
const pairs = JSON.parse(read('design/contrast.json')).pairs
for (const p of pairs) {
  const r = ratio(p.text, p.on)
  if (r < p.min) problems.push(`${p.text} on ${p.on} is ${r.toFixed(2)}:1, needs ${p.min}:1 (${p.for})`)
}

let notes = 0
for (const t of Object.values(tokens))
  for (const [, said, on] of (t.usage ?? '').matchAll(/(\d+(?:\.\d+)?):1 on ([a-z][a-z0-9-]*)/g)) {
    if (!tokens[on]) continue
    notes++
    const r = ratio(t.name, on)
    if (Math.abs(r - Number(said)) > 0.1) problems.push(`${t.name}: its usage note says ${said}:1 on ${on}, it is ${r.toFixed(2)}:1`)
  }

if (problems.length) {
  console.log(problems.join('\n') + `\n\n${problems.length} contrast problem(s). Change the colour in design/tokens.json, or the note if only the note is wrong.`)
  process.exit(1)
}
console.log(`check-contrast: ${pairs.length} pairs pass; ${notes} ratios in usage notes are right.`)
