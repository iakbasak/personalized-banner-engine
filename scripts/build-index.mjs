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
// The page an agent reads when it meets Mavera from outside: https://llmstxt.org. The demo serves it at /llms.txt.
const repo = 'https://github.com/iakbasak/personalized-banner-engine'
const raw = 'https://raw.githubusercontent.com/iakbasak/personalized-banner-engine/main'
const link = (title, path, note) => `- [${title}](${raw}/${path}): ${note}`
const llms = [
  '# Mavera',
  '',
  `> A design system written for people and for AI agents: ${all.length} React components with typed props, tokens with usage notes, recipes for whole tasks, and checks that say what to use instead. It runs a personalised banner engine for a fictional cosmetics store.`,
  '',
  `To build with Mavera, clone ${repo}, run \`npm ci\`, and start at AGENTS.md. Work from the top layer down and stop at the first that fits: recipe, block, component, token. Run \`npm run lint:system\` after every UI edit. If nothing fits, say what is missing; don't invent it.`,
  '',
  '## Start here',
  '',
  link('AGENTS.md', 'AGENTS.md', 'which skill, recipe or guideline answers which question'),
  link('Choose a component', 'design/INDEX.md', 'every component by need, by its other names, and by what it gets confused with'),
  link('Recipes', 'design/recipes/README.md', 'whole tasks already solved, such as a report, a list with an editor, a category page'),
  link('Brand book', 'design/README.md', 'voice, layout, type and colour roles'),
  '',
  '## Tokens',
  '',
  link('tokens.json', 'design/tokens.json', 'every token with its usage note, the source'),
  link('mavera.tokens.json', 'design/mavera.tokens.json', 'the same tokens in the Design Tokens Community Group format, for other tools'),
  link('contrast.json', 'design/contrast.json', 'which colours may carry text on which grounds'),
  '',
  '## Components',
  '',
  ...all.map((g) => link(g.name, `design/components/${g.name}.md`, g.summary.replace(/\s+/g, ' '))),
  '',
  '## Optional',
  '',
  link('DESIGN.md', 'DESIGN.md', 'how the system is built and enforced'),
  link('AI benchmark', 'benchmark/README.md', 'how well an agent builds with Mavera, measured'),
  '- [Live demo](https://iakbasak.github.io/personalized-banner-engine/): the components in use',
]
const site = process.argv[2] ? dir : join(root, 'public')
writeFileSync(join(site, 'llms.txt'), llms.join('\n') + '\n')
console.log(`INDEX.md and llms.txt: ${all.length} components, with their props`)
