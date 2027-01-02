import { useId, type ReactNode } from 'react'

/** The container for one chart or table on an admin page: one panel per question. Guideline: design/components/Panel.md. */
interface PanelProps {
  title: string
  /** One short line on the right that says how to use what is inside, or a live count. */
  hint?: ReactNode
  /** A SegmentedControl that filters only this panel. */
  tools?: ReactNode
  /** Anchor to scroll to. */
  id?: string
  /** `preview` is the sticky PreviewPane column beside a table. */
  kind?: 'content' | 'preview'
  children: ReactNode
}

export function Panel({ title, hint, tools, id, kind = 'content', children }: PanelProps) {
  const titleId = useId()
  const Tag = kind === 'preview' ? 'aside' : 'section'
  const hintLine = hint !== undefined && <span className="panel__hint">{hint}</span>
  return (
    <Tag className={kind === 'preview' ? 'panel preview-pane' : 'panel'} id={id} aria-labelledby={titleId}>
      <header className={tools ? 'panel__head panel__head--tools' : 'panel__head'}>
        <h2 id={titleId}>{title}</h2>
        {tools ? (
          <div className="panel__tools">
            {tools}
            {hintLine}
          </div>
        ) : (
          hintLine
        )}
      </header>
      {children}
    </Tag>
  )
}
