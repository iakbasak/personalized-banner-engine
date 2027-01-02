import { useMemo, useState } from 'react'
import { ChoiceChips } from '../../components/ChoiceChips'
import { Button } from '../../components/Button'
import { EmptyState } from '../../components/EmptyState'
import { Filter, FilterRow } from '../../components/FilterRow'
import { Checkbox } from '../../components/FormField'
import { PageHeader } from '../../components/PageHeader'
import { PreviewTable } from '../../components/PreviewTable'
import { SegmentedControl } from '../../components/SegmentedControl'
import { products } from '../../data/catalog'
import { evaluate } from '../../engine/evaluate'
import type { PageContext } from '../../engine/types'
import { PAGES, pageLabels } from '../../state/pages'
import { useStore } from '../../state/useStore'

type BannerType = 'all' | 'slider' | 'vertical'
const typeOf = (p: PageContext): Exclude<BannerType, 'all'> => (p === 'home' ? 'slider' : 'vertical')

/**
 * Every shopper on every page, as a table. Filters narrow it to the pages or
 * banner type you are checking; "Personalised only" blanks the fallbacks so
 * the cases that fired stand out.
 */
export function Preview() {
  const { shoppers, rules, go } = useStore()
  const [pages, setPages] = useState<PageContext[]>([])
  const [type, setType] = useState<BannerType>('all')
  const [onlyPersonal, setOnlyPersonal] = useState(false)

  const cols = PAGES.filter((p) => (pages.length === 0 || pages.includes(p)) && (type === 'all' || typeOf(p) === type))

  const counts = useMemo(() => {
    let personal = 0
    for (const s of shoppers) for (const p of cols) if (evaluate(s, p, rules, products).match) personal++
    return { personal, total: shoppers.length * cols.length }
  }, [shoppers, rules, cols])

  return (
    <div className="admin-page admin-page--wide">
      <PageHeader title="Preview">What each shopper sees on each page, with the rules as they are set now. Select a cell to open it in the storefront.</PageHeader>

      <FilterRow
        count={
          <>
            <strong>{counts.personal}</strong> of {counts.total} slots personalised
          </>
        }
      >
        <Filter label="Page">
          <ChoiceChips label="Pages" allLabel="All" options={PAGES.map((p) => ({ id: p, label: pageLabels[p].en }))} value={pages} onChange={setPages} />
        </Filter>
        <Filter label="Banner">
          <SegmentedControl
            label="Banner"
            options={[
              { id: 'all', label: 'All' },
              { id: 'slider', label: 'Home slider' },
              { id: 'vertical', label: 'Category banner' },
            ]}
            value={type}
            onChange={setType}
          />
        </Filter>
        <Checkbox label="Personalised only" checked={onlyPersonal} onChange={setOnlyPersonal} />
      </FilterRow>

      {cols.length === 0 ? (
        <EmptyState
          action={
            <Button
              variant="quiet"
              onClick={() => {
                setPages([])
                setType('all')
              }}
            >
              Clear filters
            </Button>
          }
        >
          No page matches these filters. The home slider only runs on Home; category banners only on Lips, Eyes, Face and Prep &amp; set.
        </EmptyState>
      ) : (
        <PreviewTable shoppers={shoppers} pages={cols} onlyPersonal={onlyPersonal} onOpen={(shopperId, page) => go({ view: 'store', shopperId, page })} />
      )}
    </div>
  )
}
