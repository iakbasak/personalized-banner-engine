import { createContext, useContext } from 'react'

/** Says that something is done. Give `undo` whenever the step can be taken back. */
export type ShowToast = (message: string, undo?: () => void) => void

export const ToastContext = createContext<ShowToast>(() => {})

/** `const toast = useToast()`, then `toast('Copy is offline', putBack)`. Guideline: design/components/Toast.md. */
export const useToast = () => useContext(ToastContext)
