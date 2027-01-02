// Writes design/INDEX.md, the one page an AI agent reads to choose a component, from the component guidelines.
// The guidelines are the source: edit those, then run `npm run index`. A test fails when the two disagree.
import { readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { guidelines, read, registry, root } from './guidelines.mjs'

const sources = readdirSync(join(root, 'src'), { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.tsx'))
  .map((f) => `src/${f.replaceAll('\\', '/')}`)
  .sort()
const seenIn = (cls) => sources.find((f) => new RegExp(`class(Name)?=[^>]*["\`' ]${cls}["\`' ]`).test(read(f)))

/** Where the component lives: its own file, or for a CSS component its class and a page that uses it. */
const code = (name) =>
  Object.values(registry())
    .filter((c) => c.usage.endsWith(`/${name}.md`))
    .flatMap((c) => c.files?.map((f) => `\`${f}\``) ?? [`class \`${c.class}\` in \`${seenIn(c.class)}\``])
    .join(', ')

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

const target = process.argv[2] ? resolve(process.argv[2]) : join(root, 'design/INDEX.md')
writeFileSync(target, out.join('\n') + '\n')
console.log(`INDEX.md: ${all.length} components`)
