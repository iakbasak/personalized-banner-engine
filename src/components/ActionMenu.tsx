import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Tooltip } from './Tooltip'

interface MenuAction {
  /** A verb and, if needed, its object: "Move up". */
  label: string
  onSelect: () => void
  /** Stays in the list, so that the menu always looks the same. */
  disabled?: boolean
}

interface ActionMenuProps {
  /** Names the thing it acts on: "More actions for Running low". */
  label: string
  /** At least two beside the destructive one. Fewer than three in all: use quiet Buttons. */
  actions: [MenuAction, MenuAction, ...MenuAction[]]
  /** What can't be undone. It always stands last, after a line, and opens a ConfirmDialog. */
  destructive?: MenuAction
}

/** The less-used actions on one thing, behind one button. Guideline: design/components/ActionMenu.md. */
export function ActionMenu({ label, actions, destructive }: ActionMenuProps) {
  const [open, setOpen] = useState<'first' | 'last' | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const items = () => [...list.current!.querySelectorAll<HTMLElement>('[role=menuitem]')]

  useLayoutEffect(() => {
    if (!open) return
    // It hangs from the right edge of its button, and from the left one where there is no room
    if (list.current!.getBoundingClientRect().left < 0) list.current!.style.inset = '100% auto auto 0'
    items()
      .at(open === 'first' ? 0 : -1)!
      .focus()
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !root.current!.contains(e.target as Node) && setOpen(null)
    addEventListener('pointerdown', onDown)
    return () => removeEventListener('pointerdown', onDown)
  }, [open])

  const closeAndReturn = () => {
    setOpen(null)
    button.current!.focus()
  }
  const onListKey = (e: KeyboardEvent) => {
    const all = items()
    const at = all.indexOf(document.activeElement as HTMLElement)
    const next = { ArrowDown: at + 1, ArrowUp: at - 1 + all.length, Home: 0, End: all.length - 1 }[e.key]
    if (next !== undefined) {
      e.preventDefault()
      all[next % all.length].focus()
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      closeAndReturn()
    }
  }
  const item = (a: MenuAction, danger = false) => (
    <button
      key={a.label}
      type="button"
      role="menuitem"
      tabIndex={-1}
      className={danger ? 'menu__item menu__item--danger' : 'menu__item'}
      aria-disabled={a.disabled}
      onClick={() => {
        if (a.disabled) return
        // Focus goes back first, so that a dialog it opens can return it here
        closeAndReturn()
        a.onSelect()
      }}
    >
      {a.label}
    </button>
  )

  return (
    <div
      ref={root}
      className="menu"
      onBlur={(e) => {
        if (e.relatedTarget && !root.current!.contains(e.relatedTarget)) setOpen(null)
      }}
    >
      <Tooltip text="More actions">
        <button
          ref={button}
          type="button"
          className="menu__toggle"
          aria-label={label}
          aria-haspopup="menu"
          aria-expanded={!!open}
          aria-controls={open ? id : undefined}
          onClick={() => setOpen((o) => (o ? null : 'first'))}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
            e.preventDefault()
            setOpen(e.key === 'ArrowDown' ? 'first' : 'last')
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M5 12h.01M12 12h.01M19 12h.01" />
          </svg>
        </button>
      </Tooltip>
      {open && (
        <div ref={list} className="menu__list" role="menu" id={id} aria-label={label} onKeyDown={onListKey}>
          {actions.map((a) => item(a))}
          {destructive && (
            <>
              <div className="menu__rule" role="separator" />
              {item(destructive, true)}
            </>
          )}
        </div>
      )}
    </div>
  )
}
