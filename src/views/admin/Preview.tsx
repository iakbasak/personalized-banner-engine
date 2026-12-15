import { Banner } from '../../components/Banner'
import type { PageContext, Shopper } from '../../engine/types'
import { PAGES, pageLabels, useStore } from '../../state/store'
import { useBanner } from '../../state/useBanner'

/** Every shopper on every page, at once. The fastest way to check a rule change. */
export function Preview() {
  const { shoppers } = useStore()
  return (
    <div className="admin-page">
      <header className="admin-page__head">
        <div>
          <h1>Preview</h1>
          <p className="muted">Each row is a shopper, each column a page. Select a banner to open that view in the storefront.</p>
        </div>
      </header>
      <div className="matrix" role="table" aria-label="Banner per shopper and page">
        <div className="matrix__row matrix__row--head" role="row">
          <span role="columnheader" />
          {PAGES.map((p) => (
            <span key={p} role="columnheader">
              {pageLabels[p].en}
            </span>
          ))}
        </div>
        {shoppers.map((s) => (
          <div className="matrix__row" role="row" key={s.id}>
            <span role="rowheader" className="matrix__who">
              <strong>{s.name}</strong>
              <small>{s.summary}</small>
            </span>
            {PAGES.map((p) => (
              <Cell key={p} shopper={s} page={p} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Cell({ shopper, page }: { shopper: Shopper; page: PageContext }) {
  const { lang, go } = useStore()
  const { decision, copy } = useBanner(shopper, page)
  return (
    <button role="cell" className="matrix__cell" onClick={() => go({ view: 'store', shopperId: shopper.id, page })} aria-label={`${shopper.name} on ${page}: ${copy.headline}`}>
      <span className="mini">
        <Banner match={decision.match} layout={decision.rule?.layout ?? null} copy={copy} lang={lang} interactive={false} />
      </span>
      <small className={decision.match ? '' : 'muted'}>{decision.rule?.name ?? 'Editorial fallback'}</small>
    </button>
  )
}
