import type { ReactNode } from 'react'

interface EmptyStateProps {
  /** Only when nothing has been made yet. Leave it out when a filter simply has no match. */
  title?: string
  /** Why there is nothing, and what to change or what happens until then. */
  children: ReactNode
  /** One quiet Button. */
  action?: ReactNode
}

/** Says why there is nothing to show, and what to do. Guideline: design/components/EmptyState.md. */
export function EmptyState({ title, children, action }: EmptyStateProps) {
  if (!title)
    return (
      <div className="empty-state">
        <p>{children}</p>
        {action}
      </div>
    )
  return (
    <div className="empty-copy">
      <strong>{title}</strong>
      <p className="muted">{children}</p>
      {action}
    </div>
  )
}
