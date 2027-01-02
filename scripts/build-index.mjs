// Writes design/INDEX.md, the one page an AI agent reads to choose a component, from the component guidelines.
// The guidelines are the source: edit those, then run `npm run index`. It also writes each component's props into its
// guideline, from the TypeScript. A test fails when any of them disagree. To write elsewhere: node scripts/build-index.mjs <folder>
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { guidelines, read, registry, root } from './guidelines.mjs'
import { propsOf, shapesIn } from './props.mjs'

/** The registered parts of a guideline, such as DataTable, TwoLines and NoValue. */
const parts = (name) => Object.entries(registry()).filter(([, c]) => c.usage.endsWith(`/${name}.md`))

/** Where the component lives. PreviewPane is a Panel, so it has no file of its own. */
const code = (name) => [...new Set(parts(name).flatMap(([, c]) => c.files?.map((f) => `\`${f}\``) ?? ['`src/components/Panel.tsx`, `kind="preview"`']))].join(', ')

const START = '<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->'
const END = '<!-- /Props -->'

/** The props of every part, as TypeScript with the comments the code carries. */
function propsBlock(name) {
  const blocks = []
  const add = (title, props) => blocks.push([title, ...props.map((p) => `  ${p.name}${p.optional ? '?' : ''}: ${p.type}${p.note ? ` // ${p.note}` : ''}`)].join('\n'))
  // The component the guideline is named after comes first
  for (const [part, c] of parts(name).sort(([a], [b]) => Number(b === name) - Number(a === name))) {
    const props = c.files && propsOf(part, c.files[0])
    if (!props) continue
    add(part, props)
    for (const [shape, fields] of shapesIn(props, c.files[0])) add(shape, fields)
  }
  return blocks.length ? [START, '```ts', blocks.join('\n\n'), '```', END].join('\n') : ''
}

const out = [
  '<!-- Generated from design/components/*.md by `npm run index`. Edit those, not this file. -->',
  '# Choose a component',
  '',
  'Find the need, open the guideline, then build. If none fits, say what is missing instead of inventing one.',
  '',
]
const all = guidelines()

out.push('## By component', '', '| Component | Also called | Belongs to | Use it when | Code |', '|---|---|---|---|---|')
for (const g of all) out.push(`| [${g.name}](components/${g.name}.md) | ${g.alsoCalled} | ${g.belongsTo} | ${g.useWhen.join(' ')} | ${code(g.name)} |`)

out.push('', '## Often confused', '', '| You reached for | But you need | Use |', '|---|---|---|')
for (const g of all) for (const r of g.instead) out.push(`| ${g.name} | ${r.need} | ${r.use} |`)

const dir = process.argv[2] ? resolve(process.argv[2]) : join(root, 'design')
mkdirSync(join(dir, 'components'), { recursive: true })
writeFileSync(join(dir, 'INDEX.md'), out.join('\n') + '\n')

for (const { name } of all) {
  const md = read(`design/components/${name}.md`).replace(new RegExp(`${START}[\\s\\S]*?${END}\\n\\n`), '')
  const block = propsBlock(name)
  // At the end of "In code"
  const at = md.indexOf('\n## ', md.indexOf('## In code') + 5) + 1
  writeFileSync(join(dir, 'components', `${name}.md`), block ? `${md.slice(0, at)}${block}\n\n${md.slice(at)}` : md)
}
console.log(`INDEX.md: ${all.length} components, with their props`)
