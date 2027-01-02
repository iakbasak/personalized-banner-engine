import type { CSSProperties } from 'react'
import { DataTable } from '../../components/DataTable'
import { Icon } from '../../components/Icon'
import { icons } from '../../components/icons'
import { colourGroups, slugOf, tokensOf, typeGroups, valueOf, type Token } from './content'
import { Inline } from './Markdown'

/** Light-on-dark colours are shown on surface-inverse, where they are used. */
const onDark = (t: Token) => /^on-(inverse|colour)|^inverse-ghost/.test(t.name) || (t.name.startsWith('on-') && valueOf(t).toLowerCase() === '#ffffff')

function Swatches({ list }: { list: Token[] }) {
  return (
    <ul className="sg-swatches">
      {list.map((t) => (
        <li className="sg-swatch" key={t.name}>
          <span className={`sg-swatch__chip ${onDark(t) ? 'is-on-dark' : ''}`} style={{ '--sg-colour': `var(--${t.name})` } as CSSProperties} />
          <code className="sg-swatch__name">{t.name}</code>
          <span className="sg-swatch__value">{valueOf(t)}</span>
          <span className="sg-swatch__usage">
            <Inline text={t.usage ?? ''} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function TypeStyles({ group }: { group: (typeof typeGroups)[number] }) {
  return (
    <ul className="sg-type">
      {group.styles.map((s) => (
        <li key={s.name}>
          <span className={`sg-type__sample ${s.name}`}>{s.sample ?? 'Velvet Matte 007 Bold Red'}</span>
          <span className="sg-type__meta">
            <code>{s.name}</code>
            <span>
              {s.fontSize} / {s.lineHeight}, {s.fontWeight}
            </span>
            <span>{s.usage}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

const Spacing = () => (
  <ul className="sg-scale">
    {tokensOf('spacing').map((t) => (
      <li key={t.name}>
        <code>{t.name}</code>
        <span className="sg-scale__bar" style={{ width: `var(--${t.name})` }} />
        <span className="sg-scale__value">{valueOf(t)}</span>
      </li>
    ))}
  </ul>
)

const Radius = () => (
  <ul className="sg-tiles">
    {tokensOf('radius').map((t) => (
      <li key={t.name}>
        <span className="sg-tile" style={{ borderRadius: `var(--${t.name})` }} />
        <code>{t.name}</code>
        <span className="muted">{valueOf(t)}</span>
      </li>
    ))}
  </ul>
)

const Elevation = () => (
  <ul className="sg-tiles sg-tiles--lifted">
    {['shadow-raised', 'shadow-popover', 'shadow-menu', 'shadow-trace'].map((n) => (
      <li key={n}>
        <span className="sg-tile sg-tile--surface" style={{ boxShadow: `var(--${n})` }} />
        <code>{n}</code>
      </li>
    ))}
  </ul>
)

const TokenTable = ({ list, label }: { list: Token[]; label: string }) => (
  <DataTable
    label={label}
    rows={list}
    rowKey={(t) => t.name}
    columns={[
      { key: 'token', label: 'Token', cell: (t) => <code>{t.name}</code> },
      { key: 'value', label: 'Value', cell: (t) => valueOf(t) },
      { key: 'use', label: 'Use', cell: (t) => <Inline text={t.usage ?? ''} /> },
    ]}
  />
)

const StoreIcons = () => (
  <ul className="sg-tiles">
    {Object.entries(icons).map(([name, d]) => (
      <li key={name}>
        <span className="sg-tile sg-tile--icon">
          <Icon d={d} />
        </span>
        <code>{name}</code>
      </li>
    ))}
  </ul>
)

/** What a foundation page draws from the tokens, by the id of its section. */
const drawings: Record<string, React.ReactNode> = {
  ...Object.fromEntries(colourGroups.map((g) => [slugOf(g.title), <Swatches key={g.title} list={g.tokens} />])),
  ...Object.fromEntries(typeGroups.map((g) => [slugOf(g.name), <TypeStyles key={g.name} group={g} />])),
  spacing: <Spacing />,
  radius: <Radius />,
  elevation: <Elevation />,
  duration: <TokenTable label="Duration" list={tokensOf('duration')} />,
  easing: <TokenTable label="Easing" list={tokensOf('easing')} />,
  'store-icons': <StoreIcons />,
}

export const Drawing = ({ id }: { id: string }) => drawings[id]
