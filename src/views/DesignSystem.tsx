import { PageHeader } from '../components/PageHeader'
import { Panel } from '../components/Panel'
import { SearchField } from '../components/SearchField'
import { SegmentedControl } from '../components/SegmentedControl'
import { StatCard } from '../components/StatCard'
import { StatusPill } from '../components/StatusPill'
import { useState } from 'react'
import designMd from '../../DESIGN.md?raw'
import tokens from '../../design/tokens.json'
import { AttentionCallout } from '../blocks/AttentionCallout'
import { Button } from '../components/Button'
import { ActionMenu } from '../components/ActionMenu'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Skeleton } from '../components/Skeleton'
import { Tooltip } from '../components/Tooltip'
import { useToast } from '../components/useToast'
import { DataTable, TwoLines } from '../components/DataTable'
import { Fields, NumberField, Switch } from '../components/FormField'
import { ProductGrid } from '../components/ProductCard'
import { PromoCard } from '../components/PromoCard'
import { SideNav } from '../components/SideNav'
import { Banner } from '../components/Banner'
import { ChoiceChips } from '../components/ChoiceChips'
import { Flag } from '../components/Flag'
import { products } from '../data/catalog'
import { shoppers } from '../data/shoppers'
import { useBanner } from '../state/useBanner'
import { useStore } from '../state/useStore'

/**
 * A living style guide: every swatch, type style and scale is read from design/tokens.json,
 * every specimen is the app's own component, and every description comes from the component's guideline.
 * Nothing on this page is drawn by hand, so it can't disagree with the screens it documents.
 */

const REPO = 'https://github.com/iakbasak/personalized-banner-engine/blob/main/'

type Token = { name: string; value: string | Record<string, string>; usage?: string }
type Family = { tokens: Token[] }
const t = tokens as unknown as Record<string, Family> & {
  type: { groups: { name: string; styles: { name: string; fontSize: string; lineHeight?: string; fontWeight?: number; sample?: string; usage?: string }[] }[] }
}
const all = Object.values(t).flatMap((f) => (f as Family).tokens ?? [])
const valueOf = (tk: Token) => (typeof tk.value === 'string' ? tk.value : Object.values(tk.value)[0])

const guidelines = import.meta.glob('../../design/components/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const components = Object.entries(guidelines)
  .map(([path, md]) => {
    const name = path.split('/').pop()!.replace('.md', '')
    const summary = md.split('\n').find((l) => l.trim() && !l.startsWith('#') && !l.startsWith('-')) ?? ''
    const row = designMd.match(new RegExp(`^\\| ${name}(?: \\([^)]*\\))? \\| ([^|]+) \\|$`, 'm'))
    return { name, summary, usedIn: row?.[1].trim() ?? '' }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

/** Colours grouped by role, in the order the brand book explains them. */
const colourGroups: { title: string; test: (n: string) => boolean }[] = [
  { title: 'Grounds and ink', test: (n) => /^(surface|ink|line)/.test(n) && !n.includes('inverse') },
  { title: 'System', test: (n) => /^(system|focus|on-system)/.test(n) },
  { title: 'Status', test: (n) => /^(positive|negative|warning|attention|info)/.test(n) },
  { title: 'Dark surfaces and on colour', test: (n) => n.includes('inverse') || n.startsWith('on-') || n === 'scrim' },
  { title: 'Brand and price', test: (n) => /^(brand|sale)/.test(n) },
  { title: 'Charts', test: (n) => n.startsWith('chart') },
  { title: 'Language flags', test: (n) => n.startsWith('flag') },
]
/** Each colour appears once, in the first group it fits. */
const colourGroupOf = (name: string) => colourGroups.findIndex((g) => g.test(name))
/** Light-on-dark colours are shown on surface-inverse, where they are used. */
const onDark = (tk: Token) => /^on-(inverse|colour)|^inverse-ghost/.test(tk.name) || (tk.name.startsWith('on-') && valueOf(tk).toLowerCase() === '#ffffff')

/** Guidelines use a little Markdown: *emphasis*, **strong** and `code`. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/)
        .map((part, i) =>
          part.startsWith('**') ? (
            <strong key={i}>{part.slice(2, -2)}</strong>
          ) : part.startsWith('*') && part.length > 1 ? (
            <em key={i}>{part.slice(1, -1)}</em>
          ) : part.startsWith('`') ? (
            <code key={i}>{part.slice(1, -1)}</code>
          ) : (
            part
          ),
        )}
    </>
  )
}

const sections = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'space', label: 'Space and shape' },
  { id: 'motion', label: 'Motion' },
  { id: 'components', label: 'Components' },
]

const scrollToSection = (id: string) => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export function DesignSystem() {
  const families = Object.entries(t).filter(([, f]) => (f as Family).tokens)
  return (
    <div className="admin">
      <SideNav title="Mavera" label="Design system" items={sections} onSelect={scrollToSection} />

      <div className="admin-page admin-page--wide">
        <PageHeader title="Mavera design system">
          The tokens and components behind both the storefront and the admin. Everything on this page is read from the same files the app uses, so it can't drift from the screens.
        </PageHeader>

        <section className="kpis" aria-label="At a glance">
          <StatCard value={String(all.length)} label="Tokens" note={`In ${families.length} families, each with a usage note`} />
          <StatCard
            value={String(t.type.groups.reduce((n, g) => n + g.styles.length, 0))}
            label="Type styles"
            note={`${t.type.groups.length} groups: ${t.type.groups.map((g) => g.name).join(', ')}`}
          />
          <StatCard value={String(components.length)} label="Components" note="Each with a guideline" />
          <StatCard value="0" label="Raw values" note="The build fails on any colour or size that isn't a token" />
        </section>

        <Panel id="colour" title="Colour" hint="Names say what a colour is for, not what it looks like">
          {colourGroups.map((g, gi) => {
            const list = (t.color.tokens as Token[]).filter((tk) => colourGroupOf(tk.name) === gi)
            if (!list.length) return null
            return (
              <div className="sg-group" key={g.title}>
                <h3 className="sg-group__title">{g.title}</h3>
                <ul className="sg-swatches">
                  {list.map((tk) => (
                    <li className="sg-swatch" key={tk.name} title={tk.usage}>
                      <span className={`sg-swatch__chip ${onDark(tk) ? 'is-on-dark' : ''}`} style={{ '--sg-colour': `var(--${tk.name})` } as React.CSSProperties} />
                      <code className="sg-swatch__name">{tk.name}</code>
                      <span className="sg-swatch__value">{valueOf(tk).replace(/^\{(.+)\}$/, '→ $1')}</span>
                      <span className="sg-swatch__usage">{tk.usage}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </Panel>

        <Panel id="type" title="Type" hint="DM Sans throughout; Young Serif for the wordmark">
          {t.type.groups.map((g) => (
            <div className="sg-group" key={g.name}>
              <h3 className="sg-group__title">{g.name}</h3>
              <ul className="sg-type">
                {g.styles.map((s) => (
                  <li key={s.name}>
                    <span className={`sg-type__sample ${s.name}`}>{s.sample ?? 'Velvet Matte 007 Bold Red'}</span>
                    <span className="sg-type__meta">
                      <code>{s.name}</code> {s.fontSize}
                      {s.lineHeight ? ` / ${s.lineHeight}` : ''}
                      {s.fontWeight ? `, ${s.fontWeight}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Panel>

        <Panel id="space" title="Space and shape" hint="A 4px base with half steps">
          <div className="sg-group">
            <h3 className="sg-group__title">Spacing</h3>
            <ul className="sg-scale">
              {t.spacing.tokens.map((tk) => (
                <li key={tk.name}>
                  <code>{tk.name}</code>
                  <span className="sg-scale__bar" style={{ width: `var(--${tk.name})` }} />
                  <span className="sg-scale__value">{valueOf(tk)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="sg-group">
            <h3 className="sg-group__title">Radius and elevation</h3>
            <ul className="sg-tiles">
              {t.radius.tokens.map((tk) => (
                <li key={tk.name}>
                  <span className="sg-tile" style={{ borderRadius: `var(--${tk.name})` }} />
                  <code>{tk.name}</code>
                </li>
              ))}
              {['shadow-raised', 'shadow-popover', 'shadow-menu', 'shadow-trace'].map((n) => (
                <li key={n}>
                  <span className="sg-tile sg-tile--surface" style={{ boxShadow: `var(--${n})` }} />
                  <code>{n}</code>
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel id="motion" title="Motion" hint="Short and quiet; switched off when the system asks for reduced motion">
          <ul className="sg-motion">
            {[...t.duration.tokens, ...t.easing.tokens].map((tk) => (
              <li key={tk.name}>
                <code>{tk.name}</code>
                <span className="sg-motion__value">{valueOf(tk)}</span>
                <span className="sg-motion__usage">{tk.usage}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel id="components" title="Components" hint="Live specimens are the app's own components">
          <Specimens />
          <ul className="sg-components">
            {components.map((c) => (
              <li key={c.name}>
                <a className="sg-components__name" href={`${REPO}design/components/${c.name}.md`} target="_blank" rel="noreferrer">
                  {c.name}
                </a>
                <span className="sg-components__summary">
                  <Inline text={c.summary} />
                </span>
                {c.usedIn && (
                  <span className="sg-components__used">
                    <Inline text={c.usedIn} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}

/** One live example per family of controls. Interactions work; nothing is saved. */
function Specimens() {
  const { lang } = useStore()
  const emma = useBanner(
    shoppers.find((s) => s.id === 'emma')!,
    'home',
  )
  const olivia = useBanner(
    shoppers.find((s) => s.id === 'olivia')!,
    'eyes',
  )
  const [range, setRange] = useState('28')
  const [pages, setPages] = useState<string[]>(['home', 'lips'])
  const [days, setDays] = useState(14)
  const [on, setOn] = useState(true)
  const [query, setQuery] = useState('')
  const [asking, setAsking] = useState(false)
  const toast = useToast()
  return (
    <div className="sg-specimens">
      <Specimen name="PersonalisedBanner" wide>
        <div className="sg-banners">
          <span className="mini">
            <Banner match={emma.decision.match} layout={emma.decision.rule?.layout ?? null} copy={emma.copy} lang={lang} />
          </span>
          <div className="sg-banners__promo">
            <PromoCard slide={olivia.slides[0]} lang={lang} />
          </div>
        </div>
      </Specimen>
      <Specimen name="Button">
        <div className="sg-row">
          <Button>Approve and go live</Button>
          <Button variant="quiet">Reject</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Specimen>
      <Specimen name="ConfirmDialog">
        <Button variant="quiet" onClick={() => setAsking(true)}>
          Delete draft
        </Button>
        {asking && (
          <ConfirmDialog title="Delete this draft?" confirmLabel="Delete draft" cancelLabel="Keep draft" onConfirm={() => setAsking(false)} onCancel={() => setAsking(false)}>
            This is an example. Nothing is deleted.
          </ConfirmDialog>
        )}
      </Specimen>
      <Specimen name="Toast">
        <Button variant="quiet" onClick={() => toast('Copy is offline', () => toast('Copy is live again'))}>
          Take offline
        </Button>
      </Specimen>
      <Specimen name="Tooltip">
        <Tooltip text="An example. It says a few words more.">
          <Button variant="quiet">Hover or focus</Button>
        </Tooltip>
      </Specimen>
      <Specimen name="ActionMenu">
        <ActionMenu
          label="More actions (example)"
          actions={[
            { label: 'Move up', onSelect: () => toast('Moved up') },
            { label: 'Move down', onSelect: () => toast('Moved down') },
          ]}
          destructive={{ label: 'Delete', onSelect: () => setAsking(true) }}
        />
      </Specimen>
      <Specimen name="EmptyState">
        <EmptyState>Nothing is waiting for review. New drafts show up here.</EmptyState>
      </Specimen>
      <Specimen name="Skeleton">
        <div className="sg-search">
          <Skeleton shape="text" label="Loading (example)" />
        </div>
      </Specimen>
      <Specimen name="StatusPill">
        <div className="sg-row">
          <StatusPill status="live">Live</StatusPill>
          <StatusPill status="review">Needs review</StatusPill>
          <StatusPill status="auto">Auto</StatusPill>
          <StatusPill status="paused">Paused</StatusPill>
          <StatusPill status="rejected">Rejected</StatusPill>
          <StatusPill status="off">Off</StatusPill>
        </div>
      </Specimen>
      <Specimen name="SegmentedControl">
        <SegmentedControl
          label="Date range"
          options={[
            { id: '7', label: 'Last 7 days' },
            { id: '28', label: 'Last 28 days' },
            { id: '90', label: 'Last 90 days' },
          ]}
          value={range}
          onChange={setRange}
        />
      </Specimen>
      <Specimen name="ChoiceChips">
        <ChoiceChips
          label="Show on"
          options={[
            { id: 'home', label: 'Home' },
            { id: 'lips', label: 'Lips' },
            { id: 'eyes', label: 'Eyes' },
          ]}
          value={pages}
          onChange={setPages}
        />
      </Specimen>
      <Specimen name="FormField">
        <Fields>
          <NumberField label="Latest after try-on" unit="days" max={90} value={days} onChange={setDays} />
          <Switch label="Example case" checked={on} onChange={setOn} />
        </Fields>
      </Specimen>
      <Specimen name="SearchField">
        <div className="sg-search">
          <SearchField label="Search (example)" placeholder="Search products or cases" value={query} onChange={setQuery} />
        </div>
      </Specimen>
      <Specimen name="LanguageFlag">
        <div className="sg-row">
          <span className="sg-row">
            <Flag lang="en" /> English
          </span>
          <span className="sg-row">
            <Flag lang="tr" /> Turkish
          </span>
        </div>
      </Specimen>
      <Specimen name="StatCard">
        <div className="sg-kpi">
          <StatCard
            label="Uplift over holdout"
            icon="uplift"
            value="+143%"
            note="More clicks than the same shoppers would give the editorial banner"
            change={{ now: 143, before: 140.8, points: true }}
          />
        </div>
      </Specimen>
      <Specimen name="AttentionCallout">
        <div className="sg-attention">
          <AttentionCallout label="Needs attention (example)" heading="h3" items={[{ text: '1 copy draft waiting for review.', action: 'Review copy' }]} />
        </div>
      </Specimen>
      <Specimen name="ProductCard" wide>
        <div className="sg-cards">
          <ProductGrid list={products.filter((p) => p.category === 'lips').slice(0, 3)} lang={lang} />
        </div>
      </Specimen>
      <Specimen name="DataTable" wide>
        <DataTable
          label="Example"
          rows={products.slice(0, 3)}
          rowKey={(p) => p.id}
          columns={[
            { key: 'product', label: 'Product', cell: (p) => <TwoLines sub={p.shade.name}>{p.title}</TwoLines> },
            { key: 'state', label: 'Copy', cell: () => <StatusPill status="auto">Auto</StatusPill> },
            { key: 'price', label: 'Price', numeric: true, cell: (p) => `$${p.price}` },
          ]}
        />
      </Specimen>
    </div>
  )
}

function Specimen({ name, wide = false, children }: { name: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <figure className={`sg-specimen ${wide ? 'sg-specimen--wide' : ''}`}>
      <div className="sg-specimen__stage">{children}</div>
      <figcaption>
        <a href={`${REPO}design/components/${name}.md`} target="_blank" rel="noreferrer">
          {name}
        </a>
      </figcaption>
    </figure>
  )
}
