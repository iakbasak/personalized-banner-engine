// Fails when a page draws a component by hand instead of using it, or when a guideline is incomplete.
// Tokenrails finds rebuilt <button>s, unknown variants and raw values; this covers what has no HTML element of its
// own, such as a status pill, by the classes each component owns ("owns" in design/components.json).
// Run: node scripts/check-components.mjs [file.tsx …]
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { guidelines, read, registry, root } from './guidelines.mjs'

const components = registry()
const problems = []

const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(resolve(root, 'src'), { recursive: true, encoding: 'utf8' })
      .filter((f) => f.endsWith('.tsx'))
      .map((f) => `src/${f.replaceAll('\\', '/')}`)

for (const file of files) {
  const lines = read(file).split('\n')
  for (const [name, c] of Object.entries(components)) {
    if (!c.owns || c.files.includes(file)) continue
    // Whole class names and modifiers (pill, pill--live), inside any string: "…", '…' or `…`
    const own = new RegExp(`["'\`](?:[^"'\`<>]*\\s)?(${c.owns.join('|')})(?:--[\\w-]*)?(?=[\\s"'\`$])`)
    lines.forEach((line, i) => {
      for (const [, value] of line.matchAll(/class(?:Name)?=(\{[^}]*\}?|"[^"]*")/g))
        if (own.test(value)) problems.push(`${file}:${i + 1}: hand-made ${name}\n    use <${name}> from ${c.import}\n    ${c.usage}`)
    })
  }
}

const names = new Set(guidelines().map((g) => g.name))
const examples = read('src/views/docs/Example.tsx')
const guides = Object.values(components).map((c) => c.usage)
for (const g of guidelines()) {
  const at = `design/components/${g.name}.md`
  if (g.title !== g.name) problems.push(`${at}: the title must be "# ${g.name}"`)
  if (!g.alsoCalled) problems.push(`${at}: add "**Also called:**", the other names people and models use for it`)
  if (!g.belongsTo) problems.push(`${at}: add "**Belongs to:**": storefront, admin or both`)
  if (!g.useWhen.length) problems.push(`${at}: add "## Use it when" with at least one situation`)
  if (g.rules.length !== 2 || g.rules.some((n) => n < 2)) problems.push(`${at}: end with "## Do and don't", with at least two rules under "### Do" and two under "### Don't"`)
  if (!new RegExp(`^  ${g.name}: \\{`, 'm').test(examples)) problems.push(`src/views/docs/Example.tsx: add a live example of ${g.name}`)
  if (!guides.some((u) => u.endsWith(`/${g.name}.md`))) problems.push(`${at}: register ${g.name} in design/components.json, with its file or its class`)
  if (g.instead.length < 2) problems.push(`${at}: add "## Use something else" with the two components it is most confused with`)
}
for (const [name, c] of Object.entries(components)) {
  const guide = c.usage.match(/Guide: design\/components\/(\w+)\.md$/)?.[1]
  if (!names.has(guide)) problems.push(`design/components.json: ${name} must end its usage with "Guide: design/components/<Name>.md"`)
}

if (problems.length) {
  console.log(problems.join('\n'))
  console.log(`\n${problems.length} problem(s). design/INDEX.md says which component fits which need.`)
  process.exit(1)
}
console.log(`check-components: ${files.length} files use Mavera's components; ${names.size} guidelines are complete.`)
