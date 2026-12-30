import { Button } from '../components/Button'

export type AttentionItem = { text: string; action: string; onAction?: () => void }

/**
 * Ready-made block: a short list of things that need a person, each with one quiet Button.
 * Renders nothing when the list is empty. Guideline: design/components/AttentionCallout.md.
 */
export function AttentionCallout({ items, label = 'Needs attention', heading: Heading = 'h2' }: { items: AttentionItem[]; label?: string; heading?: 'h2' | 'h3' }) {
  if (!items.length) return null
  return (
    <section className="attention" aria-label={label}>
      <Heading className="attention__title">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M12 3 2 20h20L12 3ZM12 10v4M12 17.5v.01" />
        </svg>
        Needs attention
      </Heading>
      <ul>
        {items.map((item) => (
          <li key={item.action}>
            <span>{item.text}</span>
            <Button variant="quiet" size="small" onClick={item.onAction}>
              {item.action}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
