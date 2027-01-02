import { Icon } from './Icon'
import { icons } from './icons'

interface SectionTabsProps<T extends string> {
  tabs: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  /** A way to everything, on the right. */
  more?: { label: string; onClick: () => void }
}

/** Large text tabs over a product grid on a store page. Guideline: design/components/SectionTabs.md. */
export function SectionTabs<T extends string>({ tabs, value, onChange, more }: SectionTabsProps<T>) {
  return (
    <section className="wrap section-head">
      <div className="tabs" role="tablist">
        {tabs.map((tab) => (
          <button key={tab.id} role="tab" aria-selected={tab.id === value} className={tab.id === value ? 'is-on' : ''} onClick={() => onChange(tab.id)}>
            {tab.label}
          </button>
        ))}
      </div>
      {more && (
        <button className="shop-all" onClick={more.onClick}>
          {more.label} <Icon d={icons.chevron} size={16} />
        </button>
      )}
    </section>
  )
}
