import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { Button } from './Button'

interface ConfirmDialogProps {
  /** A question that names the thing: "Delete this draft?" Never "Are you sure?" */
  title: string
  /** One or two sentences: what is lost, and what stays. */
  children: ReactNode
  /** The action again, in the same words: "Delete draft". */
  confirmLabel: string
  /** What stays when they don't: "Keep draft". */
  cancelLabel: string
  onConfirm: () => void
  /** Also called on Escape. */
  onCancel: () => void
}

/** Asks before something that can't be undone. Render it only while it is open. Guideline: design/components/ConfirmDialog.md. */
export function ConfirmDialog({ title, children, confirmLabel, cancelLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()

  // The browser traps focus, makes the page behind inert, and gives focus back on close. It starts on the first
  // button, which is the safe one. A layout effect, so that close() runs before React removes the element.
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
    >
      <h2 className="dialog__title" id={`${id}-title`}>
        {title}
      </h2>
      <p className="dialog__text" id={`${id}-text`}>
        {children}
      </p>
      <div className="dialog__actions">
        <Button variant="quiet" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
