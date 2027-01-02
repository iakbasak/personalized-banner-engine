import type { ReactNode } from 'react'

/** Top of every admin page. Its title is the page's only h1. Guideline: design/components/PageHeader.md. */
interface PageHeaderProps {
  title: string
  /** One sentence: what the page answers, not what it contains. */
  children: ReactNode
}

export function PageHeader({ title, children }: PageHeaderProps) {
  return (
    <header className="admin-page__head">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
    </header>
  )
}
