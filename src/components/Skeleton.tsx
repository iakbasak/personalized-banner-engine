interface SkeletonProps {
  /** What is on its way, for screen readers: "Loading products". */
  label: string
  /** The shape of what comes: a product grid, table rows, or lines of text. */
  shape: 'products' | 'rows' | 'text'
  /** How many cards, rows or lines. As many as you expect. */
  count?: number
}

const bones = (n: number) => Array.from({ length: n }, (_, i) => <i key={i} className="skeleton__bone" />)

/** Holds the place of content that is loading, so the page doesn't jump. Guideline: design/components/Skeleton.md. */
export function Skeleton({ label, shape, count = shape === 'products' ? 4 : 3 }: SkeletonProps) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div className={`skeleton skeleton--${shape}`} aria-hidden="true">
        {shape === 'text'
          ? bones(count)
          : Array.from({ length: count }, (_, i) => (
              <div key={i} className={shape === 'rows' ? 'skeleton__row' : 'skeleton__card'}>
                {bones(shape === 'rows' ? 4 : 2)}
              </div>
            ))}
      </div>
    </div>
  )
}
