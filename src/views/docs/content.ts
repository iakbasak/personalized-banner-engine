import brandBook from '../../../design/README.md?raw'
import designMd from '../../../DESIGN.md?raw'
import tokens from '../../../design/tokens.json'

/**
 * What the design system site shows, read from the files the app and the AI agents use:
 * tokens from design/tokens.json, foundations from the brand book, components from their guidelines.
 */

export const REPO = 'https://github.com/iakbasak/personalized-banner-engine/blob/main/'

export type Token = { name: string; value: string | Record<string, string>; usage?: string }
type TypeStyle = { name: string; fontSize: string; lineHeight?: string; fontWeight?: number; sample?: string; usage?: string }

const families = tokens as unknown as Record<string, { tokens: Token[] }>
export const typeGroups = (tokens as unknown as { type: { groups: { name: string; styles: TypeStyle[] }[] } }).type.groups
export const tokensOf = (...names: string[]) => names.flatMap((n) => families[n].tokens)
export const valueOf = (t: Token) => (typeof t.value === 'string' ? t.value : Object.values(t.value)[0]).replace(/^\{(.+)\}$/, '→ $1')
const tokenFamilies = Object.values(families).filter((f) => f.tokens)
export const counts = { tokens: tokenFamilies.reduce((n, f) => n + f.tokens.length, 0), families: tokenFamilies.length, styles: typeGroups.reduce((n, g) => n + g.styles.length, 0) }

export const slugOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export interface Section {
  id: string
  title: string
  md: string
}

export interface DocPage {
  slug: string
  title: string
  group: 'start' | 'foundations' | 'components'
  /** One or two sentences under the title. */
  summary: string
  sections: Section[]
  rules?: { do: string[]; dont: string[] }
  /** The file this page is written in. */
  source: string
  /** What Copy as Markdown copies. */
  markdown: string
  /** Components only. */
  alsoCalled?: string
  belongsTo?: string
  usedIn?: string
}

const bullets = (md: string) => [...md.matchAll(/^- (.+)$/gm)].map((m) => m[1])

/** Takes the Do and Don't lists out of a text, so the page can show them side by side at its end. */
function splitRules(md: string, level: '###' | '####') {
  const at = md.indexOf(`\n${level} Do\n`)
  if (at < 0) return { body: md, rules: undefined }
  const [yes, no] = md.slice(at).split(`\n${level} Don't\n`)
  return { body: md.slice(0, at), rules: { do: bullets(yes), dont: bullets(no) } }
}

/* ---------- Components ---------- */

const guidelines = import.meta.glob('../../../design/components/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

const componentPages: DocPage[] = Object.entries(guidelines)
  .map(([path, raw]) => {
    const title = path.split('/').pop()!.replace('.md', '')
    const [md, rest] = raw.split("\n## Do and don't\n")
    const [head, ...parts] = md.split('\n## ')
    return {
      slug: slugOf(title),
      title,
      group: 'components' as const,
      summary: head.split('\n\n')[1],
      alsoCalled: head.match(/^\*\*Also called:\*\* (.+)$/m)?.[1],
      belongsTo: head.match(/^\*\*Belongs to:\*\* (.+)$/m)?.[1],
      usedIn: designMd.match(new RegExp(`^\\| ${title}(?: \\([^)]*\\))? \\| ([^|]+) \\|$`, 'm'))?.[1].trim(),
      sections: parts.map((p) => {
        const [name, ...lines] = p.split('\n')
        return { id: slugOf(name), title: name, md: lines.join('\n') }
      }),
      rules: rest ? splitRules(`\n${rest}`, '###').rules : undefined,
      source: `design/components/${title}.md`,
      markdown: raw.replace(/^<!--.*-->\n/gm, ''),
    }
  })
  .sort((a, b) => a.title.localeCompare(b.title))

/* ---------- Foundations ---------- */

const tokenTable = (list: Token[]) => ['| Token | Value | Use |', '|---|---|---|', ...list.map((t) => `| \`${t.name}\` | ${valueOf(t)} | ${(t.usage ?? '').replaceAll('|', '\\|')} |`)].join('\n')
const typeTable = () =>
  [
    '| Style | Size / line height | Weight | Use |',
    '|---|---|---|---|',
    ...typeGroups.flatMap((g) => g.styles.map((s) => `| \`${s.name}\` | ${s.fontSize} / ${s.lineHeight} | ${s.fontWeight} | ${s.usage ?? ''} |`)),
  ].join('\n')

/** A chapter of the brand book. `tables` are the tokens it is about: drawn on the page, written out in the Markdown. */
function foundation(title: string, heading: string, summary: string, drawn: string[], tables: string[] = []): DocPage {
  const level = heading.split(' ')[0]
  const start = brandBook.indexOf(`\n${heading}\n`)
  const from = brandBook.slice(start + heading.length + 2)
  const end = from.search(new RegExp(`^#{2,${level.length}} `, 'm'))
  const chapter = end < 0 ? from : from.slice(0, end)
  const { body, rules } = splitRules(chapter, level === '##' ? '###' : '####')
  // The voice chapter keeps its pairs in a table: one sentence that is right, one that is wrong
  const pairs = body.match(/^\| Do \| Don't \|\n\|.+\|\n((?:\|.+\|\n)+)/m)
  const cells = pairs?.[1]
    .trim()
    .split('\n')
    .map((row) => row.split('|').map((c) => c.trim()))
  return {
    slug: slugOf(title),
    title,
    group: 'foundations',
    summary,
    sections: [...drawn.map((d) => ({ id: slugOf(d), title: d, md: '' })), { id: 'how-to-use-it', title: 'How to use it', md: pairs ? body.replace(pairs[0], '') : body }],
    rules: cells ? { do: cells.map((c) => c[1]), dont: cells.map((c) => c[2]) } : rules,
    source: 'design/README.md',
    markdown: [`# ${title}`, summary, chapter.trim().replace(/^####/gm, '##').replace(/^###/gm, '##'), ...tables].join('\n\n') + '\n',
  }
}

/** Colours grouped by role, in the order the brand book explains them. Each colour appears once, in the first group it fits. */
const roles: [string, (name: string) => boolean][] = [
  ['Grounds and ink', (n) => /^(surface|ink|line)/.test(n) && !n.includes('inverse')],
  ['System', (n) => /^(system|focus|on-system)/.test(n)],
  ['Status', (n) => /^(positive|negative|warning|attention|info)/.test(n)],
  ['Dark surfaces and on colour', (n) => n.includes('inverse') || n.startsWith('on-') || n === 'scrim'],
  ['Brand and price', (n) => /^(brand|sale)/.test(n)],
  ['Charts', (n) => n.startsWith('chart')],
  ['Language flags', (n) => n.startsWith('flag')],
]
export const colourGroups = roles.map(([title], i) => ({ title, tokens: tokensOf('color').filter((t) => roles.findIndex(([, fits]) => fits(t.name)) === i) }))

const foundationPages: DocPage[] = [
  foundation(
    'Colour',
    '### Colour',
    'Black, white and the colour of the product. Names say what a colour is for, not what it looks like.',
    colourGroups.map((g) => g.title),
    [tokenTable(tokensOf('color'))],
  ),
  foundation(
    'Typography',
    '### Type',
    `DM Sans for everything, Young Serif for the wordmark. ${counts.styles} styles cover the storefront and the admin.`,
    typeGroups.map((g) => g.name),
    [typeTable()],
  ),
  foundation(
    'Space and shape',
    '### Shape, depth, space',
    'A 4px base with half steps, round corners and very little shadow.',
    ['Spacing', 'Radius', 'Elevation'],
    [tokenTable(tokensOf('spacing', 'radius', 'shadow'))],
  ),
  foundation('Motion', '### Motion and states', 'Short and quiet, and switched off when the system asks for reduced motion.', ['Duration', 'Easing'], [tokenTable(tokensOf('duration', 'easing'))]),
  foundation('Icons', '## Iconography', 'Thin line icons that take the colour of the text around them.', ['Store icons']),
  foundation('Voice', '## Content fundamentals', 'Warm, sure of itself and brief in the store. Plain and exact in the admin.', []),
]

/* ---------- The site ---------- */

const introduction: DocPage = {
  slug: 'introduction',
  title: 'Mavera design system',
  group: 'start',
  summary: "The tokens and components behind both the storefront and the admin. Every page here is read from the same files the app uses, so it can't drift from the screens.",
  sections: [
    { id: 'at-a-glance', title: 'At a glance', md: '' },
    { id: 'all-components', title: 'All components', md: '' },
  ],
  source: 'DESIGN.md',
  markdown: designMd,
}

/** Every page, in the order of the menu. Previous and Next follow it. */
export const pages: DocPage[] = [introduction, ...foundationPages, ...componentPages]
export const pageOf = (slug: string) => pages.find((p) => p.slug === slug) ?? introduction
export const hrefOf = (slug: string, section?: string) => `#/system/${slug}${section ? `/${section}` : ''}`
export const components = componentPages

/** Finds a page by its name or by what else people call it: "modal" finds ConfirmDialog. */
export const matches = (p: DocPage, query: string) => `${p.title} ${p.alsoCalled ?? ''}`.toLowerCase().includes(query.trim().toLowerCase())
