// Reads the component guidelines. Every guideline has the same top: a summary, "Also called", "Belongs to",
// "Use it when" and "Use something else", and the same end: "Do and don't". The index, the check and the tests all read them through here.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = join(dirname(fileURLToPath(import.meta.url)), '..')
export const read = (path) => readFileSync(join(root, path), 'utf8')
export const registry = () => JSON.parse(read('design/components.json'))

const section = (md, title) => md.split(`\n## ${title}\n`)[1]?.split('\n## ')[0] ?? ''

export function guidelines() {
  return readdirSync(join(root, 'design/components'))
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const md = read(`design/components/${f}`)
      return {
        name: f.replace('.md', ''),
        title: md.match(/^# (.+)$/m)?.[1],
        summary: md.split('\n\n')[1] ?? '',
        alsoCalled: md.match(/^\*\*Also called:\*\* (.+)$/m)?.[1] ?? '',
        belongsTo: md.match(/^\*\*Belongs to:\*\* (.+)$/m)?.[1] ?? '',
        useWhen: [...section(md, 'Use it when').matchAll(/^- (.+)$/gm)].map((m) => m[1]),
        instead: [...section(md, 'Use something else').matchAll(/^\| (.+) \| (.+) \|$/gm)].map((m) => ({ need: m[1], use: m[2] })).filter((r) => r.need !== 'When you need'),
        rules: section(md, "Do and don't")
          .split("\n### Don't\n")
          .map((list) => [...list.matchAll(/^- (.+)$/gm)].length),
      }
    })
}
