import { useToast } from '../../components/useToast'

/** Some frames refuse the clipboard. The older way still works in most of them. */
function copyBySelection(text: string) {
  const box = document.createElement('textarea')
  box.value = text
  box.className = 'sr-only'
  document.body.append(box)
  const back = document.activeElement as HTMLElement | null
  box.select()
  const done = document.execCommand('copy')
  box.remove()
  back?.focus()
  return done
}

/** Copies a text and says so. */
export function useCopy() {
  const toast = useToast()
  return async (text: string, said: string) => {
    const done = await navigator.clipboard?.writeText(text).then(
      () => true,
      () => false,
    )
    toast(done || copyBySelection(text) ? said : 'The browser blocked copying. Open the file on GitHub instead')
  }
}
