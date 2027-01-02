import type { ComponentProps } from 'react'

/**
 * Mavera's one button. When to use which variant: design/components/Button.md.
 * It takes no className or style on purpose: a new look is a new variant, documented first.
 */
type Look =
  /** `system` is the one main action in an admin view, never on the storefront. `quiet` is everything beside a main action. */
  | { variant?: 'system' | 'quiet'; size?: 'small' | 'medium' }
  /** Storefront only: the one action that adds to the bag or starts a flow. */
  | { variant: 'storefront'; size?: 'medium' | 'large' }

type ButtonProps = Look & Omit<ComponentProps<'button'>, 'className' | 'style'>

const variants = { system: '', quiet: ' btn--quiet', storefront: ' btn--primary' }
const sizes = { small: ' btn--small', medium: '', large: ' btn--lg' }

export function Button({ variant = 'system', size = 'medium', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`btn${variants[variant]}${sizes[size]}`} {...rest} />
}
