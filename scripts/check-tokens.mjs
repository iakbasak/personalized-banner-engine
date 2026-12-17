// Fails if a stylesheet sets a value that is not a design-system token.
// Every colour, size, spacing, weight, duration and angle must be var(--token).
// Allowed literals: 0, 1 (unitless, as in flex: 1), percentages, fr, viewport
// units, unitless ratios and multipliers in calc(); breakpoints in @media and
// @container conditions; anything inside url(). Run: node scripts/check-tokens.mjs
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'

const root = resolve(dirname(new URL(import.meta.url).pathname), '..')
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['src/ds/mavera.css']

const rules = [
  [/#[0-9a-f]{3,8}\b/i, 'hex colour'],
  [/\b(rgba?|hsla?|oklch|oklab|lab|lch|color)\(/i, 'colour function'],
  [/:\s*[^;]*\b(white|black|red|blue|green|gray|grey)\b/i, 'named colour'],
  [/-?\d*\.?\d+(px|rem|em|pt|ms|s|deg|turn|cqi|cqw|ch)\b/, 'raw length, time or angle'],
  [/font-weight:\s*\d/, 'raw font weight'],
  [/opacity:\s*0?\.\d/, 'raw opacity'],
  [/z-index:\s*[2-9]/, 'raw z-index'],
  [/line-height:\s*(?!1;|1 )\d/, 'raw line height'],
]

let problems = 0
for (const f of files) {
  const lines = readFileSync(resolve(root, f), 'utf8').split('\n')
  let inComment = false
  lines.forEach((raw, i) => {
    let line = raw
    // strip comments (single- and multi-line)
    if (inComment) {
      const end = line.indexOf('*/')
      if (end < 0) return
      line = line.slice(end + 2)
      inComment = false
    }
    line = line.replace(/\/\*.*?\*\//g, '')
    const open = line.indexOf('/*')
    if (open >= 0) {
      line = line.slice(0, open)
      inComment = true
    }
    // conditions and data URIs are not design values
    line = line.replace(/@(media|container)[^{]*\{/g, '{').replace(/url\([^)]*\)/g, 'url()')
    // token names can contain colour words (--flag-gb-red): judge what is left outside var()
    const bare = line.replace(/var\(--[\w-]+\)/g, 'var()')
    for (const [re, what] of rules) {
      const m = re.exec(bare)
      if (m) {
        problems++
        console.log(`${f}:${i + 1}: ${what}: ${m[0].trim()}\n    ${raw.trim()}`)
      }
    }
  })
}
if (problems) {
  console.log(`\n${problems} value(s) outside the design system. Add a token to design/tokens.json and use var(--name).`)
  process.exit(1)
}
console.log(`check-tokens: ${files.join(', ')} uses design-system tokens only.`)
