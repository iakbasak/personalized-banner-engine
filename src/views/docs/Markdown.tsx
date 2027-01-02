import { Fragment, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { DataTable } from '../../components/DataTable'
import { components, hrefOf } from './content'
import { useCopy } from './useCopy'

/** The Markdown the guidelines are written in: paragraphs, lists, tables, code and the props block. Nothing else. */

const pageByName = new Map(components.map((c) => [c.title, c.slug]))
const names = new RegExp(`\\b(${[...pageByName.keys()].join('|')})\\b`)

/** *emphasis*, **strong**, `code` and [links]. With `link`, the name of a component leads to its page, except on that page (`self`). */
export function Inline({ text, link = false, self }: { text: string; link?: boolean; self?: string }): ReactNode {
  return text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('**')) return <strong key={i}>{<Inline text={part.slice(2, -2)} />}</strong>
    if (part.startsWith('*') && part.length > 1) return <em key={i}>{<Inline text={part.slice(1, -1)} />}</em>
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>
    const anchor = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
    if (anchor)
      return (
        <a key={i} href={anchor[2]}>
          {anchor[1]}
        </a>
      )
    if (!link) return part
    return part.split(names).map((word, j) =>
      word !== self && pageByName.has(word) ? (
        <a key={`${i}-${j}`} href={hrefOf(pageByName.get(word)!)}>
          {word}
        </a>
      ) : (
        word
      ),
    )
  })
}

export function CodeBlock({ code }: { code: string }) {
  const copy = useCopy()
  return (
    <div className="docs-code">
      {/* It scrolls sideways, so the keyboard has to reach it */}
      <pre tabIndex={0} role="region" aria-label="Code example">
        <code>{code}</code>
      </pre>
      <span className="docs-code__copy">
        <Button variant="quiet" size="small" aria-label="Copy code" onClick={() => copy(code, 'Code copied')}>
          Copy
        </Button>
      </span>
    </div>
  )
}

/** The props block that `npm run index` writes, as one table per part. */
function PropsTables({ block }: { block: string }) {
  const parts = block
    .trim()
    .split('\n\n')
    .map((part) => {
      const [title, ...lines] = part.split('\n')
      return { title, props: lines.map((l) => l.match(/^ {2}(\w+)(\??): (.+?)(?: \/\/ (.+))?$/)).filter((m) => m !== null) }
    })
    .filter((p) => p.props.length)
  return parts.map((p) => (
    <Fragment key={p.title}>
      <h3>{parts.length > 1 ? `Props of ${p.title}` : 'Props'}</h3>
      <DataTable
        label={`Props of ${p.title}`}
        rows={p.props}
        rowKey={(m) => m[1]}
        columns={[
          { key: 'prop', label: 'Prop', cell: (m) => <code>{m[1]}</code> },
          { key: 'type', label: 'Type', cell: (m) => <code>{m[3]}</code> },
          { key: 'needed', label: 'Required', cell: (m) => (m[2] ? 'No' : 'Yes') },
          { key: 'note', label: 'What it does', cell: (m) => <Inline text={m[4] ?? '–'} /> },
        ]}
      />
    </Fragment>
  ))
}

const cellsOf = (row: string) =>
  row
    .slice(1, -1)
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replaceAll('\\|', '|'))

function Table({ lines }: { lines: string[] }) {
  const [head, , ...rows] = lines.map(cellsOf)
  return (
    <DataTable
      label={head.join(', ')}
      rows={rows}
      rowKey={(r) => r[0]}
      columns={head.map((label, i) => ({ key: label, label, cell: (r: string[]) => <Inline text={r[i]} link={label === 'Use'} /> }))}
    />
  )
}

/** A list, with the lists that are indented under its items. */
function List({ lines }: { lines: string[] }) {
  const Tag = /^\d/.test(lines[0]) ? 'ol' : 'ul'
  const items: { text: string; under: string[] }[] = []
  for (const line of lines) {
    if (/^\s/.test(line)) items[items.length - 1].under.push(line.replace(/^ {2}/, ''))
    else items.push({ text: line.replace(/^(-|\d+\.) /, ''), under: [] })
  }
  return (
    <Tag>
      {items.map((item, i) => (
        <li key={i}>
          <Inline text={item.text} />
          {item.under.length > 0 && <List lines={item.under} />}
        </li>
      ))}
    </Tag>
  )
}

export function Markdown({ md }: { md: string }) {
  const out: ReactNode[] = []
  const lines = md.split('\n')
  /** The lines from `i` on for which `same` holds. */
  const take = (i: number, same: (l: string) => boolean) => {
    const end = lines.findIndex((l, j) => j >= i && !same(l))
    return lines.slice(i, end < 0 ? undefined : end)
  }
  let props = false
  for (let i = 0; i < lines.length;) {
    const line = lines[i]
    let used = 1
    if (line.startsWith('<!-- Props')) props = true
    else if (line.startsWith('<!--')) props = false
    else if (line.startsWith('```')) {
      const code = take(i + 1, (l) => !l.startsWith('```'))
      used = code.length + 2
      out.push(props ? <PropsTables key={i} block={code.join('\n')} /> : <CodeBlock key={i} code={code.join('\n')} />)
    } else if (line.startsWith('#')) out.push(<h3 key={i}>{line.replace(/^#+ /, '')}</h3>)
    else if (line.startsWith('|')) {
      const rows = take(i, (l) => l.startsWith('|'))
      used = rows.length
      out.push(<Table key={i} lines={rows} />)
    } else if (/^(-|\d+\.) /.test(line)) {
      const list = take(i, (l) => /^\s*(-|\d+\.) /.test(l))
      used = list.length
      out.push(<List key={i} lines={list} />)
    } else if (line.trim())
      out.push(
        <p key={i}>
          <Inline text={line} />
        </p>,
      )
    i += used
  }
  return <div className="docs-prose">{out}</div>
}
