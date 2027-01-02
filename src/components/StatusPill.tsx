import type { ReactNode } from 'react'

const looks = {
  /** Shoppers see it now. */
  live: ' pill--approved',
  /** Waits for a person to approve it. */
  review: ' pill--pending',
  /** The system writes it from the template. */
  auto: ' pill--auto',
  /** A person took it offline. */
  paused: ' pill--paused',
  rejected: ' pill--rejected',
  /** Something to know before acting: too little data, a count that waits, personalisation off. */
  warning: ' pill--warn',
  /** The engine's own decision, such as Shown. */
  engine: ' pill--system',
  /** Switched off, or doesn't apply. */
  off: '',
}

export type Status = keyof typeof looks

/** A state in one or two words. Guideline: design/components/StatusPill.md. */
interface StatusPillProps {
  status: Status
  /** The word is required: colour alone never carries a status. */
  children: ReactNode
  /** Says what a bare count means: "3 waiting for review". */
  label?: string
  /** The reason behind the status, as a tooltip. */
  title?: string
}

export function StatusPill({ status, children, label, title }: StatusPillProps) {
  return (
    <span className={`pill${looks[status]}`} aria-label={label} title={title}>
      {children}
    </span>
  )
}
