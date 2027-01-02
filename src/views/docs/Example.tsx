import { useState, type ReactNode } from 'react'
import { AttentionCallout } from '../../blocks/AttentionCallout'
import { Accordion } from '../../components/Accordion'
import { LineItem } from '../../components/LineItem'
import { QuizQuestion } from '../../components/QuizQuestion'
import { SearchPanel } from '../../components/SearchPanel'
import { Select } from '../../components/Select'
import { ShadePicker } from '../../components/ShadePicker'
import { Smear } from '../../components/Smear'
import { ownShade, shadeImage, shadesOf } from '../../data/shades'
import { ActionMenu } from '../../components/ActionMenu'
import { AppBar } from '../../components/AppBar'
import { Banner } from '../../components/Banner'
import { BundleSection } from '../../components/BundleSection'
import { Button } from '../../components/Button'
import { CaseList } from '../../components/CaseList'
import { ChoiceChips } from '../../components/ChoiceChips'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { DataTable, TwoLines } from '../../components/DataTable'
import { DecisionTrace } from '../../components/DecisionTrace'
import { EmptyState } from '../../components/EmptyState'
import { FilterBar } from '../../components/FilterBar'
import { FilterRow } from '../../components/FilterRow'
import { Flag } from '../../components/Flag'
import { Fields, NumberField, Switch, TextField } from '../../components/FormField'
import { MegaMenu } from '../../components/MegaMenu'
import { NowPreview } from '../../components/NowPreview'
import { PageHeader } from '../../components/PageHeader'
import { Panel } from '../../components/Panel'
import { PreviewTable } from '../../components/PreviewTable'
import { ProductGrid } from '../../components/ProductCard'
import { PromoCard } from '../../components/PromoCard'
import { QuizPanel } from '../../components/QuizPanel'
import { SearchField } from '../../components/SearchField'
import { SectionTabs } from '../../components/SectionTabs'
import { SegmentedControl } from '../../components/SegmentedControl'
import { SideNav } from '../../components/SideNav'
import { SiteHeader } from '../../components/SiteHeader'
import { Skeleton } from '../../components/Skeleton'
import { StatCard } from '../../components/StatCard'
import { StatusPill } from '../../components/StatusPill'
import { Tooltip } from '../../components/Tooltip'
import { TrendChart } from '../../components/TrendChart'
import { useToast } from '../../components/useToast'
import { VariantCard } from '../../components/VariantCard'
import { WhyPopover } from '../../components/WhyPopover'
import { productById, products } from '../../data/catalog'
import { allCases, rangeDates, series } from '../../data/daily'
import { filterProducts, noFilter } from '../../data/productFilter'
import { defaultRules } from '../../data/rules'
import { shoppers } from '../../data/shoppers'
import type { CopyVariant } from '../../engine/types'
import { useBanner } from '../../state/useBanner'
import { useStore } from '../../state/useStore'

/**
 * One live example per component, each the app's own component with the demo's own data.
 * They work, and nothing they do is saved. A new component gets its example here.
 */

const emma = shoppers.find((s) => s.id === 'emma')!
const olivia = shoppers.find((s) => s.id === 'olivia')!
const sophia = shoppers.find((s) => s.id === 'sophia')!
const lips = products.filter((p) => p.category === 'lips')

interface Specimen {
  show: () => ReactNode
  /** `page`: a part as wide as a page, drawn smaller on a desktop. `panel`: on the admin's ground, full width. Default: centred. */
  stage?: 'page' | 'panel'
  /** A picture of a part that would act on this very page. */
  picture?: boolean
  note?: string
}

/** Keeps the value a control needs. */
function With<T>({ start, children }: { start: T; children: (value: T, set: (next: T) => void) => ReactNode }) {
  const [value, set] = useState(start)
  return children(value, set)
}

function Confirm() {
  const [asking, setAsking] = useState(false)
  const close = () => setAsking(false)
  return (
    <>
      <Button variant="quiet" onClick={() => setAsking(true)}>
        Delete draft
      </Button>
      {asking && (
        <ConfirmDialog title="Delete this draft?" confirmLabel="Delete draft" cancelLabel="Keep draft" onConfirm={close} onCancel={close}>
          This is an example. Nothing is deleted.
        </ConfirmDialog>
      )}
    </>
  )
}

function Toasted() {
  const toast = useToast()
  return (
    <Button variant="quiet" onClick={() => toast('Copy is offline', () => toast('Copy is live again'))}>
      Take offline
    </Button>
  )
}

function Menu() {
  const toast = useToast()
  return (
    <ActionMenu
      label="More actions (example)"
      actions={[
        { label: 'Move up', onSelect: () => toast('Moved up') },
        { label: 'Move down', onSelect: () => toast('Moved down') },
      ]}
      destructive={{ label: 'Delete', onSelect: () => toast('An example. Nothing is deleted') }}
    />
  )
}

function Banners() {
  const { lang } = useStore()
  const hero = useBanner(emma, 'home')
  const vertical = useBanner(olivia, 'eyes')
  return (
    <div className="sg-banners">
      <span className="mini">
        <Banner match={hero.decision.match} layout={hero.decision.rule?.layout ?? null} copy={hero.copy} lang={lang} />
      </span>
      <div className="sg-banners__promo">
        <PromoCard slide={vertical.slides[0]} lang={lang} />
      </div>
    </div>
  )
}

function Trace() {
  const { decision, copy } = useBanner(emma, 'lips')
  const [open, setOpen] = useState(true)
  return <DecisionTrace shopper={emma} decision={decision} copy={copy} open={open} onOpenChange={setOpen} />
}

function Now() {
  const { copy } = useStore()
  const { decision, product } = useBanner(emma, 'lips')
  if (!decision.match || !product || !decision.rule) return <EmptyState>This example needs the case Tried on, didn’t buy. Switch it on in Admin, under Cases.</EmptyState>
  return <NowPreview caseId={decision.match.caseId} product={product} layout={decision.rule.layout} copy={copy} />
}

function Split() {
  const { lang } = useStore()
  const [id, setId] = useState('emma')
  const views = { emma: useBanner(emma, 'lips'), olivia: useBanner(olivia, 'eyes') }
  const view = views[id as keyof typeof views]
  const shopper = id === 'emma' ? emma : olivia
  return (
    <div className="split">
      <Panel title="Who gets it right now">
        <DataTable
          label="Who gets it right now (example)"
          rows={[emma, olivia]}
          rowKey={(s) => s.id}
          selected={id}
          onSelect={setId}
          columns={[{ key: 'shopper', label: 'Shopper', cell: (s) => <TwoLines sub={s.summary}>{s.name}</TwoLines> }]}
        />
      </Panel>
      <Panel kind="preview" title={`What ${shopper.name} sees`}>
        <div className="preview-pane__stage">
          <div className="preview-pane__promo">
            <PromoCard slide={view.slides[0]} lang={lang} />
          </div>
        </div>
      </Panel>
    </div>
  )
}

function Variant() {
  const product = productById.get('lip-velvet-007')!
  const toast = useToast()
  const [variant, setVariant] = useState<CopyVariant>({
    id: 'a',
    lang: 'en',
    headline: '007 Bold Red is still waiting',
    body: 'Velvet matte finish, up to 12 hours of wear.',
    cta: 'Add to bag',
    status: 'pending',
    source: 'claude',
  })
  const [open, setOpen] = useState(true)
  return (
    <VariantCard
      variant={variant}
      product={product}
      open={open}
      onToggle={() => setOpen(!open)}
      onChange={(patch) => setVariant({ ...variant, ...patch })}
      onDraftFrom={() => toast('An example. No draft is made')}
      onDelete={() => toast('An example. Nothing is deleted')}
    />
  )
}

function Why() {
  const { lang } = useStore()
  const { decision } = useBanner(emma, 'lips')
  return <WhyPopover decision={decision} shopper={emma} lang={lang} onConsent={() => {}} align="start" />
}

function Preview() {
  return <PreviewTable shoppers={[emma, olivia, sophia]} pages={['home', 'lips', 'eyes']} onlyPersonal={false} onOpen={() => {}} />
}

function Added({ children }: { children: (add: () => void) => ReactNode }) {
  const toast = useToast()
  return children(() => toast('An example. Nothing is added to the bag'))
}

function Shades() {
  const product = productById.get('lip-velvet-012')!
  const [shade, setShade] = useState(ownShade(product)!)
  return (
    <div className="sg-search">
      <ShadePicker shades={shadesOf(product)} value={shade} onChange={setShade} lang="en" />
      <Smear product={product} hex={shade.hex} />
    </div>
  )
}

function Line() {
  const product = productById.get('lip-velvet-012')!
  const toast = useToast()
  return (
    <ul>
      <LineItem
        product={product}
        image={shadeImage(product)}
        href="#/system/lineitem"
        note={product.shade.name}
        price="$26"
        action={
          <Button variant="quiet" aria-label={`Remove: ${product.title} (example)`} onClick={() => toast('An example. Nothing is removed')}>
            Remove
          </Button>
        }
      />
    </ul>
  )
}

const specimens: Record<string, Specimen> = {
  Accordion: {
    show: () => (
      <Accordion
        sections={[
          { id: 'details', title: 'Details', content: <p>Velvet matte finish</p> },
          { id: 'delivery', title: 'Delivery and returns', content: <p>Arrives in 2 to 4 working days.</p> },
        ]}
      />
    ),
    stage: 'panel',
  },
  ActionMenu: { show: () => <Menu /> },
  AppBar: { show: () => <AppBar />, stage: 'panel', picture: true, note: 'A picture. The real one is at the top of this page.' },
  AttentionCallout: {
    show: () => (
      <AttentionCallout
        label="Needs attention (example)"
        heading="h3"
        items={[
          { text: '1 copy draft waiting for review. Nothing goes live until someone approves it.', action: 'Review copy' },
          { text: 'Running low is switched off, so those shoppers see the editorial banner.', action: 'Open cases' },
        ]}
      />
    ),
    stage: 'panel',
  },
  BundleSection: { show: () => <Added>{(add) => <BundleSection shopper={sophia} lang="en" onAdd={add} />}</Added>, stage: 'page' },
  Button: {
    show: () => (
      <div className="sg-rows">
        <div className="sg-row">
          <Button>Approve and go live</Button>
          <Button variant="quiet">Reject</Button>
          <Button variant="storefront">Add to bag</Button>
        </div>
        <div className="sg-row">
          <Button size="small">Review copy</Button>
          <Button>Review copy</Button>
          <Button variant="storefront" size="large">
            Find my shade
          </Button>
        </div>
        <div className="sg-row">
          <Button disabled>Approve and go live</Button>
          <span className="muted">Fix the failed checks to approve</span>
        </div>
      </div>
    ),
  },
  CaseList: {
    show: () => (
      <With<string> start={defaultRules[0].id}>
        {(value, set) => (
          <div className="sg-narrow">
            <CaseList
              title="Cases"
              intro="Checked from top to bottom. The first case that fits the page wins."
              label="Cases by priority (example)"
              selected={value}
              onSelect={set}
              items={defaultRules.slice(0, 4).map((r) => ({ id: r.id, name: r.name, lead: r.priority }))}
            />
          </div>
        )}
      </With>
    ),
  },
  ChoiceChips: {
    show: () => (
      <With start={['home', 'lips']}>
        {(value, set) => (
          <ChoiceChips
            label="Show on"
            options={[
              { id: 'home', label: 'Home' },
              { id: 'lips', label: 'Lips' },
              { id: 'eyes', label: 'Eyes' },
            ]}
            value={value}
            onChange={set}
          />
        )}
      </With>
    ),
  },
  ConfirmDialog: { show: () => <Confirm /> },
  DataTable: {
    show: () => (
      <Panel title="Products" hint="An example with three rows">
        <DataTable
          label="Products (example)"
          rows={products.slice(0, 3)}
          rowKey={(p) => p.id}
          columns={[
            { key: 'product', label: 'Product', cell: (p) => <TwoLines sub={p.shade.name}>{p.title}</TwoLines> },
            { key: 'state', label: 'Copy', cell: () => <StatusPill status="auto">Auto</StatusPill> },
            { key: 'price', label: 'Price', numeric: true, cell: (p) => `$${p.price}` },
          ]}
        />
      </Panel>
    ),
    stage: 'panel',
  },
  DecisionTrace: { show: () => <Trace /> },
  EmptyState: {
    show: () => (
      <EmptyState title="No custom copy yet" action={<Button variant="quiet">Write custom copy</Button>}>
        This banner uses the safe template. Write your own when it is worth a better line.
      </EmptyState>
    ),
  },
  FilterBar: { show: () => <With start={noFilter}>{(value, set) => <FilterBar products={lips} value={value} onChange={set} lang="en" />}</With>, stage: 'page' },
  FormField: {
    show: () => (
      <With start={{ headline: '007 Bold Red is still waiting', days: 14, on: true }}>
        {(value, set) => (
          <div className="sg-rows">
            <Fields>
              <TextField label="Headline" value={value.headline} limit={42} onChange={(headline) => set({ ...value, headline })} />
              <NumberField label="Don’t repeat for" unit="days" max={90} value={value.days} onChange={(days) => set({ ...value, days })} />
            </Fields>
            <Switch label="Example case" checked={value.on} onChange={(on) => set({ ...value, on })} />
          </div>
        )}
      </With>
    ),
  },
  LanguageFlag: {
    show: () => (
      <div className="sg-row">
        <span className="sg-row">
          <Flag lang="en" /> English
        </span>
        <span className="sg-row">
          <Flag lang="tr" /> Turkish
        </span>
      </div>
    ),
  },
  LineItem: { show: () => <Line />, stage: 'panel' },
  MegaMenu: { show: () => <MegaMenu productHref={() => '#/system/megamenu'} lang="en" onPick={() => {}} onClose={() => {}} />, stage: 'page' },
  NowPreview: { show: () => <Now />, stage: 'panel' },
  PageHeader: {
    show: () => (
      <With start="28">
        {(value, set) => (
          <>
            <PageHeader title="Overview">How personalised banners perform against a 10% holdout.</PageHeader>
            <FilterRow count="Compared with the period before">
              <SegmentedControl
                label="Date range"
                options={[
                  { id: '7', label: 'Last 7 days' },
                  { id: '28', label: 'Last 28 days' },
                ]}
                value={value}
                onChange={set}
              />
            </FilterRow>
          </>
        )}
      </With>
    ),
    stage: 'panel',
  },
  Panel: {
    show: () => (
      <Panel title="By case" hint="Select a column to sort">
        <p className="muted">One chart or one table goes here.</p>
      </Panel>
    ),
    stage: 'panel',
  },
  PersonalisedBanner: { show: () => <Banners />, stage: 'panel' },
  PreviewPane: { show: () => <Split />, stage: 'panel' },
  PreviewTable: { show: () => <Preview />, stage: 'page' },
  ProductCard: { show: () => <Added>{(add) => <ProductGrid list={lips.slice(0, 4)} lang="en" onAdd={add} />}</Added>, stage: 'page' },
  QuizPanel: { show: () => <QuizPanel lang="en" onStart={() => {}} />, stage: 'page' },
  QuizQuestion: {
    show: () => (
      <With start="warm">
        {(value, set) => (
          <QuizQuestion
            step="Question 2 of 4"
            progress={0.25}
            title="Which jewellery looks best on you?"
            options={[
              { id: 'warm', label: 'Gold' },
              { id: 'cool', label: 'Silver' },
              { id: 'any', label: 'Both' },
            ]}
            value={value}
            onAnswer={set}
          />
        )}
      </With>
    ),
    stage: 'page',
  },
  SearchField: {
    show: () => (
      <With start="">
        {(value, set) => {
          const found = filterProducts(products, noFilter).filter((p) => p.title.toLowerCase().includes(value.toLowerCase())).length
          return (
            <div className="sg-search">
              <SearchField label="Search products (example)" placeholder="Search products" value={value} onChange={set} />
              <p className="muted" aria-live="polite">
                {found ? `${found} of ${products.length} products` : 'No product matches. Try part of a name, such as velvet.'}
              </p>
            </div>
          )
        }}
      </With>
    ),
  },
  SearchPanel: {
    show: () => <SearchPanel lang="en" productHref={(id) => `#/store/emma/p/${id}`} onClose={() => {}} />,
    stage: 'page',
    picture: true,
    note: 'A picture. Press Search in the store’s header to try it.',
  },
  SectionTabs: {
    show: () => (
      <With start="picked">
        {(value, set) => (
          <SectionTabs
            tabs={[
              { id: 'picked', label: 'Picked for you' },
              { id: 'best', label: 'Best sellers' },
            ]}
            value={value}
            onChange={set}
            more={{ label: 'Shop all products', onClick: () => {} }}
          />
        )}
      </With>
    ),
    stage: 'page',
  },
  SegmentedControl: {
    show: () => (
      <With start="28">
        {(value, set) => (
          <SegmentedControl
            label="Date range"
            options={[
              { id: '7', label: 'Last 7 days' },
              { id: '28', label: 'Last 28 days' },
              { id: '90', label: 'Last 90 days' },
            ]}
            value={value}
            onChange={set}
          />
        )}
      </With>
    ),
  },
  Select: {
    show: () => (
      <With start="featured">
        {(value, set) => (
          <div className="sg-rows">
            <Select
              label="Sort by:"
              options={[
                { id: 'featured', label: 'Featured' },
                { id: 'up', label: 'Price, low to high' },
                { id: 'down', label: 'Price, high to low' },
              ]}
              value={value}
              onChange={set}
            />
          </div>
        )}
      </With>
    ),
  },
  ShadePicker: { show: () => <Shades /> },
  SideNav: {
    show: () => (
      <With start="cases">
        {(value, set) => (
          <SideNav
            title="Banner engine"
            label="Admin (example)"
            items={[
              { id: 'overview', label: 'Overview', icon: 'M4 19V11M10 19V5M16 19v-6M22 19H2' },
              { id: 'cases', label: 'Cases', icon: 'M4 6h16M4 12h10M4 18h6M18 15l3 3-3 3' },
              { id: 'copy', label: 'Copy', icon: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4', status: <StatusPill status="warning">1</StatusPill> },
            ]}
            current={value}
            onSelect={set}
          />
        )}
      </With>
    ),
  },
  SiteHeader: { show: () => <SiteHeader page="lips" store="#/store/emma" homeHref="#/system/siteheader" lang="en" bagCount={2} onOpen={() => {}} />, stage: 'page' },
  Skeleton: {
    show: () => (
      <div className="sg-search">
        <Skeleton shape="text" label="Loading (example)" />
      </div>
    ),
  },
  StatCard: {
    show: () => (
      <div className="sg-narrow">
        <StatCard
          label="Uplift over holdout"
          icon="uplift"
          value="+143%"
          note="More clicks than the same shoppers would give the editorial banner"
          change={{ now: 143, before: 140.8, points: true }}
        />
      </div>
    ),
  },
  StatusPill: {
    show: () => (
      <div className="sg-row">
        <StatusPill status="live">Live</StatusPill>
        <StatusPill status="review">Needs review</StatusPill>
        <StatusPill status="auto">Auto</StatusPill>
        <StatusPill status="paused">Paused</StatusPill>
        <StatusPill status="rejected">Rejected</StatusPill>
        <StatusPill status="off">Off</StatusPill>
      </div>
    ),
  },
  Toast: { show: () => <Toasted /> },
  Tooltip: {
    show: () => (
      <Tooltip text="An example. It says a few words more.">
        <Button variant="quiet">Hover or focus</Button>
      </Tooltip>
    ),
  },
  TrendChart: {
    show: () => (
      <Panel title="Click-through per day" hint="Simulated numbers">
        <TrendChart data={series(allCases, rangeDates('last28'))} />
      </Panel>
    ),
    stage: 'panel',
  },
  VariantCard: { show: () => <Variant />, stage: 'panel' },
  WhyPopover: { show: () => <Why />, note: 'Press the link to open it.' },
}

/** The example of a component, on the ground it is made for. */
export function Example({ name }: { name: string }) {
  const { show, stage = 'centre', picture, note } = specimens[name] ?? { show: () => <EmptyState>No example yet. Add one in src/views/docs/Example.tsx.</EmptyState> }
  return (
    <>
      <div className={`docs-stage docs-stage--${stage}`} role="group" aria-label={`${name}, live example`}>
        <div className="docs-stage__inner" inert={picture}>
          {show()}
        </div>
      </div>
      {note && <p className="docs-section__note">{note}</p>}
    </>
  )
}
