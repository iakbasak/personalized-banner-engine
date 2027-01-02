interface Rate {
  /** Percent. */
  rate: number
  clicks: number
  views: number
}

interface ComparisonBarsProps extends Rate {
  /** What is compared, for screen readers and the tooltip. */
  name: string
  /** What it is compared with: the holdout, or a control. */
  reference: Rate
  labels?: [subject: string, reference: string]
  /** The largest rate in the table, so that every row shares one scale. */
  max: number
  /** Under this many views the difference is called too early. */
  minViews: number
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US')

/** Two rates as bars in a table cell, with the counts behind them on hover or focus. Part of DataTable: design/components/DataTable.md. */
export function ComparisonBars({ name, rate, clicks, views, reference, labels = ['Personalised', 'Holdout'], max, minViews }: ComparisonBarsProps) {
  const both = [
    { label: labels[0], mod: '', rate, clicks, views },
    { label: labels[1], mod: '--holdout', ...reference },
  ]
  return (
    <div className="bars" role="group" tabIndex={0} aria-label={`${name}: ${rate.toFixed(1)}% click-through against ${reference.rate.toFixed(1)}% ${labels[1].toLowerCase()}`}>
      {both.map((b) => (
        <span key={b.label} className={`bars__bar ${b.mod && `bars__bar${b.mod}`}`} style={{ width: `${(b.rate / max) * 100}%` }}>
          {b.rate.toFixed(1)}%
        </span>
      ))}
      <span className="bars__tip" role="tooltip">
        <span className="bars__tip-title">{name}</span>
        {both.map((b) => (
          <span key={b.label} className="bars__tip-row">
            <i className={`bars__key ${b.mod && `bars__key${b.mod}`}`} />
            {b.label} <strong>{b.rate.toFixed(1)}%</strong>
            <small>
              {fmt(b.clicks)} clicks from {fmt(b.views)} views
            </small>
          </span>
        ))}
        <span className="bars__tip-foot">
          {views < minViews ? (
            `Too early to call: fewer than ${fmt(minViews)} views.`
          ) : (
            <>
              <strong>{reference.rate ? (rate / reference.rate).toFixed(1) : '–'}×</strong> the {labels[1].toLowerCase()}’s click-through
            </>
          )}
        </span>
      </span>
    </div>
  )
}
