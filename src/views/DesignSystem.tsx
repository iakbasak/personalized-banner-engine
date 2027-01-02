import { useEffect, useRef, useState } from 'react'
import { Button } from '../components/Button'
import { SearchField } from '../components/SearchField'
import { SideNav } from '../components/SideNav'
import { StatCard } from '../components/StatCard'
import { useStore } from '../state/useStore'
import { components, counts, hrefOf, matches, pageOf, pages, REPO, typeGroups, type DocPage } from './docs/content'
import { Example } from './docs/Example'
import { Drawing } from './docs/Foundations'
import { Inline, Markdown } from './docs/Markdown'
import { useCopy } from './docs/useCopy'

/**
 * The design system's own site: a fixed menu, one page per foundation and component, and what is on this page.
 * Every token, rule and example is read from the files the app uses (src/views/docs/content.ts),
 * so it can't disagree with the screens it documents.
 */

const groups: { id: DocPage['group']; title: string }[] = [
  { id: 'start', title: 'Start' },
  { id: 'foundations', title: 'Foundations' },
  { id: 'components', title: 'Components' },
]

/** What the right-hand list links to, in the order of the page. */
const headingsOf = (page: DocPage) => [
  ...(page.group === 'components' ? [{ id: 'example', title: 'Example' }] : []),
  ...page.sections.map(({ id, title }) => ({ id, title })),
  ...(page.rules ? [{ id: 'do-and-dont', title: 'Do and don’t' }] : []),
]

const scrollToSection = (id: string) => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  document.getElementById(id)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
}

export function DesignSystem() {
  const { doc, section } = useStore()
  const page = pageOf(doc)
  const title = useRef<HTMLHeadingElement>(null)
  const shown = useRef(page.slug)

  // A new page starts at its top, with the focus on its title. A link to a section goes there.
  useEffect(() => {
    const before = document.title
    document.title = page.group === 'start' ? page.title : `${page.title} · Mavera design system`
    return () => {
      document.title = before
    }
  }, [page])
  useEffect(() => {
    const isNew = shown.current !== page.slug
    shown.current = page.slug
    if (isNew) title.current?.focus({ preventScroll: true })
    if (section) document.getElementById(section)?.scrollIntoView({ block: 'start' })
    else if (isNew) scrollTo({ top: 0 })
  }, [page.slug, section])

  return (
    <div className="docs">
      <Menu page={page} />
      <article className="docs__page" key={page.slug}>
        <Head page={page} titleRef={title} />
        {page.group === 'start' ? <Introduction /> : <Sections page={page} />}
        {page.rules && <Rules {...page.rules} self={page.title} />}
        <Pager page={page} />
      </article>
      <OnThisPage page={page} />
    </div>
  )
}

/** Stays in place while the page scrolls. On a phone it folds under one button. */
function Menu({ page }: { page: DocPage }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const found = pages.filter((p) => matches(p, query))

  // Keeps the current page in sight in a long menu, without moving the page itself
  useEffect(() => {
    const box = list.current
    const item = box?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!box || !item) return
    const [a, b] = [box.getBoundingClientRect(), item.getBoundingClientRect()]
    if (b.top < a.top || b.bottom > a.bottom) box.scrollTop += b.top - a.top - a.height / 2
  }, [page.slug])

  return (
    <div className={open ? 'docs__side is-open' : 'docs__side'}>
      <div className="docs__toggle">
        <Button variant="quiet" aria-expanded={open} aria-controls="docs-menu" onClick={() => setOpen(!open)}>
          {open ? 'Close menu' : 'Menu'}
        </Button>
        <span className="muted">{page.title}</span>
      </div>
      <div className="docs__menu" id="docs-menu" ref={list}>
        <div className="docs__search">
          <SearchField label="Search the design system" placeholder="Search pages" value={query} onChange={setQuery} />
          <p className="sr-only" aria-live="polite">
            {query && `${found.length} of ${pages.length} pages`}
          </p>
        </div>
        {groups.map((g) => {
          const items = found.filter((p) => p.group === g.id)
          if (!items.length) return null
          return (
            <SideNav
              key={g.id}
              title={g.title}
              label={g.title}
              items={items.map((p) => ({ id: p.slug, label: p.group === 'start' ? 'Introduction' : p.title, href: hrefOf(p.slug) }))}
              current={page.slug}
              onSelect={() => {
                setOpen(false)
                setQuery('')
              }}
            />
          )
        })}
        {!found.length && <p className="docs__none">No page matches. Try another name for it, such as modal or badge.</p>}
      </div>
    </div>
  )
}

function Head({ page, titleRef }: { page: DocPage; titleRef: React.RefObject<HTMLHeadingElement | null> }) {
  const copy = useCopy()
  return (
    <header className="docs-head">
      <h1 ref={titleRef} tabIndex={-1}>
        {page.title}
      </h1>
      <p className="docs-head__summary">
        <Inline text={page.summary} />
      </p>
      {page.alsoCalled && (
        <dl className="docs-head__facts">
          <div>
            <dt>Also called</dt>
            <dd>{page.alsoCalled}</dd>
          </div>
          <div>
            <dt>Belongs to</dt>
            <dd>{page.belongsTo}</dd>
          </div>
          {page.usedIn && (
            <div>
              <dt>Used in</dt>
              <dd>
                <Inline text={page.usedIn} />
              </dd>
            </div>
          )}
        </dl>
      )}
      <div className="docs-head__tools">
        <Button variant="quiet" size="small" onClick={() => copy(page.markdown, `${page.title} copied as Markdown`)}>
          Copy as Markdown
        </Button>
        <a href={`${REPO}${page.source}`} target="_blank" rel="noreferrer">
          Open on GitHub
        </a>
      </div>
    </header>
  )
}

function Introduction() {
  return (
    <>
      <section className="docs-section" id="at-a-glance">
        <h2>At a glance</h2>
        <div className="kpis">
          <StatCard value={String(counts.tokens)} label="Tokens" note={`In ${counts.families} families, each with a usage note`} />
          <StatCard value={String(counts.styles)} label="Type styles" note={`${typeGroups.length} groups: ${typeGroups.map((g) => g.name).join(', ')}`} />
          <StatCard value={String(components.length)} label="Components" note="Each with a guideline" />
          <StatCard value="0" label="Raw values" note="The build fails on any colour or size that isn't a token" />
        </div>
      </section>
      <section className="docs-section" id="all-components">
        <h2>All components</h2>
        <ul className="sg-components">
          {components.map((c) => (
            <li key={c.slug}>
              <a className="sg-components__name" href={hrefOf(c.slug)}>
                {c.title}
              </a>
              <span className="sg-components__summary">
                <Inline text={c.summary} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Sections({ page }: { page: DocPage }) {
  return (
    <>
      {page.group === 'components' && (
        <section className="docs-section" id="example">
          <h2>Example</h2>
          <Example name={page.title} />
        </section>
      )}
      {page.sections.map((s) => (
        <section className="docs-section" id={s.id} key={s.id}>
          <h2>{s.title}</h2>
          {page.group === 'foundations' && <Drawing id={s.id} />}
          {s.md && <Markdown md={s.md} />}
        </section>
      ))}
    </>
  )
}

/** The last word of every page. The marks say it too, never the colour alone. */
function Rules({ do: yes, dont: no, self }: { do: string[]; dont: string[]; self: string }) {
  const list = (title: string, mark: string, kind: string, rules: string[]) => (
    <div className={`docs-rules__side docs-rules__side--${kind}`}>
      <h3>{title}</h3>
      <ul>
        {rules.map((r) => (
          <li key={r}>
            <span className="docs-rules__mark" aria-hidden="true">
              {mark}
            </span>
            <span>
              <Inline text={r} link self={self} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
  return (
    <section className="docs-section" id="do-and-dont">
      <h2>Do and don’t</h2>
      <div className="docs-rules">
        {list('Do', '✓', 'do', yes)}
        {list('Don’t', '✕', 'dont', no)}
      </div>
    </section>
  )
}

function Pager({ page }: { page: DocPage }) {
  const at = pages.indexOf(page)
  const link = (to: DocPage | undefined, label: string) =>
    to && (
      <a className={`docs-pager__${label.toLowerCase()}`} href={hrefOf(to.slug)}>
        <span>{label}</span>
        {to.group === 'start' ? 'Introduction' : to.title}
      </a>
    )
  return (
    <nav className="docs-pager" aria-label="Previous and next page">
      {link(pages[at - 1], 'Previous')}
      {link(pages[at + 1], 'Next')}
    </nav>
  )
}

/** The headings of this page; the one being read is marked. */
function OnThisPage({ page }: { page: DocPage }) {
  const headings = headingsOf(page)
  const [current, setCurrent] = useState(headings[0]?.id)

  useEffect(() => {
    const ids = headingsOf(page).map((h) => h.id)
    const read = () => {
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      // The last heading that has passed the upper third of the window
      const passed = ids.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight / 3)
      setCurrent(end && scrollY > 0 ? ids[ids.length - 1] : (passed[passed.length - 1] ?? ids[0]))
    }
    read()
    addEventListener('scroll', read, { passive: true })
    return () => removeEventListener('scroll', read)
  }, [page])

  return (
    <nav className="docs__toc" aria-labelledby="docs-toc">
      <h2 id="docs-toc">On this page</h2>
      <ul>
        {headings.map((h) => (
          <li key={h.id}>
            <a href={hrefOf(page.slug, h.id)} aria-current={h.id === current ? 'location' : undefined} onClick={() => scrollToSection(h.id)}>
              {h.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
