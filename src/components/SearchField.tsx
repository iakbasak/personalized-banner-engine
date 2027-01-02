/** Filters a long list as you type. Always show a live count under it. Guideline: design/components/SearchField.md. */
interface SearchFieldProps {
  /** What it searches, for screen readers: "Search copy sets". */
  label: string
  /** Names what can be typed: "Search products or cases". */
  placeholder: string
  value: string
  onChange: (query: string) => void
}

export function SearchField({ label, placeholder, value, onChange }: SearchFieldProps) {
  return (
    <label className="search-field">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="6.5" />
        <path d="M20 20l-4.2-4.2" />
      </svg>
      <input type="search" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} />
    </label>
  )
}
