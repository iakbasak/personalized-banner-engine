import { useCallback, useEffect, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { ToastContext, type ShowToast } from './useToast'

const STAYS = 6000
const STAYS_WITH_UNDO = 10000

interface ToastProps {
  /** What happened, in a few words: "Copy is offline". */
  message: string
  /** Takes the step back. Adds an Undo button and keeps the toast longer. */
  onUndo?: () => void
  /** Called when its time is up, or after Undo. */
  onClose: () => void
}

/** One short message that leaves by itself. Pages don't render it: they call useToast(). Guideline: design/components/Toast.md. */
export function Toast({ message, onUndo, onClose }: ToastProps) {
  const [held, setHeld] = useState({ pointer: false, focus: false })
  const cameFrom = useRef<HTMLElement | null>(null)
  const waiting = held.pointer || held.focus

  // Nobody loses it while reading it or while on its button
  useEffect(() => {
    if (waiting) return
    const timer = setTimeout(onClose, onUndo ? STAYS_WITH_UNDO : STAYS)
    return () => clearTimeout(timer)
  }, [waiting, onUndo, onClose])

  return (
    <div
      className="toast"
      onPointerEnter={() => setHeld((h) => ({ ...h, pointer: true }))}
      onPointerLeave={() => setHeld((h) => ({ ...h, pointer: false }))}
      onFocus={(e: FocusEvent) => {
        cameFrom.current = e.relatedTarget as HTMLElement | null
        setHeld((h) => ({ ...h, focus: true }))
      }}
      onBlur={() => setHeld((h) => ({ ...h, focus: false }))}
    >
      <span>{message}</span>
      {onUndo && (
        <button
          className="toast__action"
          onClick={() => {
            cameFrom.current?.focus()
            onClose()
            onUndo()
          }}
        >
          Undo
        </button>
      )}
    </div>
  )
}

/** Once, around the app. It holds the one place where toasts appear; a new one replaces the last. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ n: number; message: string; undo?: () => void } | null>(null)
  const show = useCallback<ShowToast>((message, undo) => setToast((t) => ({ n: (t?.n ?? 0) + 1, message, undo })), [])
  const close = useCallback(() => setToast(null), [])
  return (
    <ToastContext value={show}>
      {children}
      <div className="toasts" role="status">
        {toast && <Toast key={toast.n} message={toast.message} onUndo={toast.undo} onClose={close} />}
      </div>
    </ToastContext>
  )
}
