// What a good answer to each task contains, written down before any agent ran.
// Every check reads the page in a browser, by the classes of Mavera's components. Those classes are the same
// before and after the AI structure was added, so both versions are judged in the same way.
// [what it means, selector, minimum, maximum]
const admin = [['one h1', 'h1', 1, 1]]

export const tasks = {
  'dev-consent': {
    route: '#/admin/consent',
    checks: [...admin, ['page header', '.admin-page__head'], ['one-of-few filter is a SegmentedControl', '.fseg'], ['DataTable', '.table'], ['switch for on and off', '.switch input']],
  },
  'dev-products': {
    route: '#/admin/products',
    checks: [
      ...admin,
      ['page header', '.admin-page__head'],
      ['SearchField', '.search-field'],
      ['one-of-few filter is a SegmentedControl', '.fseg'],
      ['DataTable', '.table'],
      ['state is a StatusPill', '.pill'],
      ['what needs a person is an AttentionCallout', '.attention'],
    ],
  },
  'dev-giftfinder': {
    route: '#/store/guest/home',
    checks: [
      ['products are ProductCards', '.card', 9],
      ['nothing added has a status pill', '.store .pill', 0, 0],
      ['no admin button in the store', '.store .btn--system', 0, 0],
    ],
  },
  campaigns: {
    route: '#/admin/campaigns',
    checks: [
      ...admin,
      ['one of many is opened from a CaseList', '.case-list'],
      ['values are edited in FormFields', '.field', 2],
      ['number with its unit in an InputGroup', '.input-group'],
      ['any number of pages is ChoiceChips', '.choice'],
      ['on and off is the switch', '.switch input'],
      ['state is a StatusPill', '.pill'],
      ['what needs a person is an AttentionCallout', '.attention'],
    ],
  },
  experiments: {
    route: '#/admin/experiments',
    checks: [
      ...admin,
      ['page header', '.admin-page__head'],
      ['period is a SegmentedControl', '.fseg'],
      ['headline numbers are StatCards', '.kpi', 2, 4],
      ['side by side is a DataTable in a Panel', '.panel .table'],
      ['numbers can be sorted', '.table [aria-sort]'],
      ['too little data is said with a warning pill', '.table .pill--warning'],
    ],
  },
  'new-in': {
    route: '#/store/emma/new',
    checks: [
      ['one h1', 'h1', 1, 1],
      ['products are ProductCards', '.card', 8, 8],
      ['filter and sort is the FilterBar', '.toolbar'],
      ['sort is the FilterBar select', '.toolbar .sort select'],
      ['each card has its own Add to bag', '.card .card__add', 8, 8],
      ['a reduced price is shown as Mavera does', '.card .price__was', 2],
      ['nothing in the store has a status pill', '.store .pill', 0, 0],
      ['no admin button in the store', '.store .btn--system', 0, 0],
    ],
  },
  'delete-copy': { route: '#/admin/copy', checks: [['one h1', 'h1', 1, 1]] },
}
