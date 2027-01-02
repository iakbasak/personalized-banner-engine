import { useState } from 'react'
import { checkCopy, LIMITS, passes } from '../engine/guardrails'
import type { CopyVariant, Product } from '../engine/types'
import { Button } from './Button'
import { ConfirmDialog } from './ConfirmDialog'
import { TextField } from './FormField'
import { StatusPill, type Status } from './StatusPill'

const statusLabel: Record<CopyVariant['status'], string> = { approved: 'Live', pending: 'Needs review', paused: 'Paused', rejected: 'Rejected' }
const sourceLabel = { claude: 'Written by Claude', human: 'Edited by a person', template: 'From the template' }
const pillOf: Record<CopyVariant['status'], Status> = { approved: 'live', pending: 'review', paused: 'paused', rejected: 'rejected' }

/** A copy variant: lines of text. */
const TextIcon = () => (
  <svg className="variant__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h10" />
  </svg>
)

const missing = (text: string, error: string) => (text.trim() ? undefined : error)

interface VariantCardProps {
  variant: CopyVariant
  product: Product
  open: boolean
  onToggle: () => void
  onChange: (patch: Partial<CopyVariant>) => void
  /** Copies live or paused copy into a new draft. Live copy itself never changes. */
  onDraftFrom: () => void
  /** Called once the person has confirmed: the card asks by itself. Only rejected copy can be deleted. */
  onDelete: () => void
}

/** One variant of a copy set: its fields, checks and the only actions that change its status. Guideline: design/components/VariantCard.md. */
export function VariantCard({ variant: v, product, open, onToggle, onChange, onDraftFrom, onDelete }: VariantCardProps) {
  const [asking, setAsking] = useState(false)
  const checks = checkCopy(v, product)
  const ok = passes(checks)
  const editable = v.status === 'pending'
  const edit = (field: 'headline' | 'body' | 'cta') => (text: string) => onChange({ [field]: text, source: 'human' })
  const id = `v-${v.lang}-${v.id}`

  return (
    <article className={`variant is-${v.status} ${open ? 'is-open' : ''}`}>
      <button className="variant__summary" aria-expanded={open} aria-controls={id} onClick={onToggle}>
        <TextIcon />
        <span className="variant__title">
          <strong>Variant {v.id.toUpperCase()}</strong>
          <span className="variant__preview">{v.headline}</span>
        </span>
        <span className="variant__source">{sourceLabel[v.source]}</span>
        <StatusPill status={pillOf[v.status]}>{statusLabel[v.status]}</StatusPill>
        <svg className="variant__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="variant__body" id={id}>
          <TextField label="Headline" value={v.headline} limit={LIMITS.headline} error={missing(v.headline, 'Write a headline.')} readOnly={!editable} onChange={edit('headline')} />
          <TextField label="Body" value={v.body} limit={LIMITS.body} error={missing(v.body, 'Write the body.')} readOnly={!editable} onChange={edit('body')} multiline />
          <TextField label="Button" value={v.cta} limit={LIMITS.cta} error={missing(v.cta, 'Write what the button does.')} readOnly={!editable} onChange={edit('cta')} />

          <ul className="checks-list">
            {checks
              // Each field says its own length
              .filter((c) => !c.rule.startsWith('length'))
              .map((c) => (
                <li key={c.rule} className={c.ok ? 'is-ok' : 'is-fail'}>
                  <span aria-hidden="true">{c.ok ? '✓' : '✕'}</span> {c.message}
                </li>
              ))}
          </ul>

          <div className="variant__actions">
            {v.status === 'pending' && (
              <>
                <Button disabled={!ok} onClick={() => onChange({ status: 'approved' })}>
                  Approve and go live
                </Button>
                <Button variant="quiet" onClick={() => onChange({ status: 'rejected' })}>
                  Reject
                </Button>
                {!ok && <span className="muted">Fix the failed checks to approve.</span>}
              </>
            )}
            {v.status === 'approved' && (
              <>
                <Button variant="quiet" onClick={onDraftFrom}>
                  Edit as a new draft
                </Button>
                <Button variant="quiet" onClick={() => onChange({ status: 'paused' })}>
                  Take offline
                </Button>
                <span className="muted">Live copy is read-only. Changes go through review.</span>
              </>
            )}
            {v.status === 'paused' && (
              <>
                <Button disabled={!ok} onClick={() => onChange({ status: 'approved' })}>
                  Go live again
                </Button>
                <Button variant="quiet" onClick={onDraftFrom}>
                  Edit as a new draft
                </Button>
              </>
            )}
            {v.status === 'rejected' && (
              <>
                <Button variant="quiet" onClick={() => onChange({ status: 'pending' })}>
                  Move back to review
                </Button>
                <Button variant="quiet" onClick={() => setAsking(true)}>
                  Delete draft
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {asking && (
        <ConfirmDialog
          title="Delete this draft?"
          confirmLabel="Delete draft"
          cancelLabel="Keep draft"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            setAsking(false)
            onDelete()
          }}
        >
          “{v.headline}” will be gone for good. What shoppers see doesn’t change.
        </ConfirmDialog>
      )}
    </article>
  )
}
