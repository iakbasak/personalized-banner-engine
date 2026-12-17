import { useState } from 'react'
import designMd from '../../DESIGN.md?raw'
import tokens from '../../design/tokens.json'
import { Banner } from '../components/Banner'
import { ChoiceChips } from '../components/ChoiceChips'
import { Flag } from '../components/Flag'
import { products } from '../data/catalog'
import { shoppers } from '../data/shoppers'
import { useBanner } from '../state/useBanner'
import { useStore } from '../state/useStore'
import { ProductGrid, PromoCard } from './Storefront'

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
  { title: 'Dark surfaces and on colour', test: (n) => n.includes('inverse') || n.startsWith('on-') },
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
      <nav className="admin__nav" aria-label="Design system">
        <span className="admin__nav-title">Mavera</span>
        {sections.map((s) => (
          <button key={s.id} onClick={() => scrollToSection(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>

      <div className="admin-page admin-page--wide">
        <header className="admin-page__head">
          <div>
            <h1>Mavera design system</h1>
            <p>The tokens and components behind both the storefront and the admin. Everything on this page is read from the same files the app uses, so it can't drift from the screens.</p>
          </div>
        </header>

        <section className="kpis" aria-label="At a glance">
          <Stat value={String(all.length)} label="Tokens" sub={`In ${families.length} families, each with a usage note`} />
          <Stat value={String(t.type.groups.reduce((n, g) => n + g.styles.length, 0))} label="Type styles" sub={`${t.type.groups.length} groups: ${t.type.groups.map((g) => g.name).join(', ')}`} />
          <Stat value={String(components.length)} label="Components" sub="Each with a guideline" />
          <Stat value="0" label="Raw values" sub="The build fails on any colour or size that isn't a token" />
        </section>

        <Section id="colour" title="Colour" hint="Names say what a colour is for, not what it looks like">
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
        </Section>

        <Section id="type" title="Type" hint="DM Sans throughout; Young Serif for the wordmark">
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
        </Section>

        <Section id="space" title="Space and shape" hint="A 4px base with half steps">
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
        </Section>

        <Section id="motion" title="Motion" hint="Short and quiet; switched off when the system asks for reduced motion">
          <ul className="sg-motion">
            {[...t.duration.tokens, ...t.easing.tokens].map((tk) => (
              <li key={tk.name}>
                <code>{tk.name}</code>
                <span className="sg-motion__value">{valueOf(tk)}</span>
                <span className="sg-motion__usage">{tk.usage}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="components" title="Components" hint="Live specimens are the app's own components">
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
        </Section>
      </div>
    </div>
  )
}

function Stat({ value, label, sub }: { value: string; label: string; sub: string }) {
  return (
    <div className="kpi">
      <span className="kpi__label">{label}</span>
      <span className="kpi__value">{value}</span>
      <span className="kpi__sub">{sub}</span>
    </div>
  )
}

function Section({ id, title, hint, children }: { id: string; title: string; hint: string; children: React.ReactNode }) {
  return (
    <section className="panel sg-section" id={id} aria-labelledby={`${id}-title`}>
      <header className="panel__head">
        <h2 id={`${id}-title`}>{title}</h2>
        <span className="muted panel__hint">{hint}</span>
      </header>
      {children}
    </section>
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
  const [on, setOn] = useState(true)
  return (
    <div className="sg-specimens">
      <Specimen name="PersonalisedBanner" wide>
        <div className="sg-banners">
          <span className="mini">
            <Banner match={emma.decision.match} layout={emma.decision.rule?.layout ?? null} copy={emma.copy} lang={lang} interactive={false} />
          </span>
          <div className="sg-banners__promo">
            <PromoCard
              slide={olivia.slides[0]}
              lang={lang}
              interactive={false}
              why={
                <span className="why-pop why-pop--on-colour">
                  <span className="why-pop__trigger">Why am I seeing this?</span>
                </span>
              }
            />
          </div>
        </div>
      </Specimen>
      <Specimen name="Button">
        <div className="sg-row">
          <button className="btn">Approve and go live</button>
          <button className="btn btn--quiet">Reject</button>
          <button className="btn" disabled>
            Disabled
          </button>
        </div>
      </Specimen>
      <Specimen name="StatusPill">
        <div className="sg-row">
          <span className="pill pill--approved">Live</span>
          <span className="pill pill--pending">Needs review</span>
          <span className="pill pill--auto">Auto</span>
          <span className="pill pill--paused">Paused</span>
          <span className="pill pill--rejected">Rejected</span>
          <span className="pill">Off</span>
        </div>
      </Specimen>
      <Specimen name="SegmentedControl">
        <div className="fseg" role="group" aria-label="Date range">
          {[
            ['7', 'Last 7 days'],
            ['28', 'Last 28 days'],
            ['90', 'Last 90 days'],
          ].map(([id, label]) => (
            <button key={id} aria-pressed={range === id} onClick={() => setRange(id)}>
              {label}
            </button>
          ))}
        </div>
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
        <div className="sg-row">
          <span className="input-group">
            <input className="input-group__input" type="number" defaultValue={14} aria-label="Latest after try-on" />
            <span className="input-group__unit">days</span>
          </span>
          <label className="switch">
            <input type="checkbox" checked={on} onChange={(e) => setOn(e.target.checked)} /> {on ? 'On' : 'Off'}
          </label>
        </div>
      </Specimen>
      <Specimen name="SearchField">
        <label className="search-field sg-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M20 20l-4.2-4.2" />
          </svg>
          <input type="search" placeholder="Search products or cases" aria-label="Search (example)" />
        </label>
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
        <div className="kpi sg-kpi">
          <span className="kpi__head">
            <span className="kpi__label">Uplift over holdout</span>
            <span className="kpi__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />
              </svg>
            </span>
          </span>
          <span className="kpi__value">+143%</span>
          <span className="delta is-up">
            <span className="delta__chip">
              <span aria-hidden="true">▲</span>2.2 pts
            </span>
            <span className="delta__vs">vs previous period</span>
          </span>
        </div>
      </Specimen>
      <Specimen name="AttentionCallout">
        <section className="attention sg-attention" aria-label="Needs attention (example)">
          <h3 className="attention__title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <path d="M12 3 2 20h20L12 3ZM12 10v4M12 17.5v.01" />
            </svg>
            Needs attention
          </h3>
          <ul>
            <li>
              <span>1 copy draft waiting for review.</span>
              <button className="btn btn--quiet btn--small">Review copy</button>
            </li>
          </ul>
        </section>
      </Specimen>
      <Specimen name="ProductCard" wide>
        <div className="sg-cards">
          <ProductGrid list={products.filter((p) => p.category === 'lips').slice(0, 3)} lang={lang} interactive={false} />
        </div>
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
