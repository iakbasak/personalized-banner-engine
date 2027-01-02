# StatusPill

A one- or two-word state, always as a word, never colour alone.

**Also called:** badge, tag, label, chip
**Belongs to:** admin

## Use it when

- A thing has a state people scan for: live, waiting, off.
- A count says how much waits behind a navigation item.

## Use something else

| When you need | Use |
|---|---|
| Something people can press | Button or ChoiceChips: a pill is never interactive |
| Something a person must act on now | AttentionCallout |
| Saying that a press worked | Toast |
| A reason longer than a sentence | a line of text beside it |
| A product on sale | the price in ProductCard: cards carry no badges |
| A category or a series in a chart | plain text, or the chart's own colours |

## In code

```tsx
<StatusPill status="live">Live</StatusPill>
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
StatusPill
  status: Status
  children: ReactNode // The word is required: colour alone never carries a status.
  label?: string // Says what a bare count means: "3 waiting for review".
  title?: string // The reason behind the status, in a Tooltip. The pill then takes focus, so the keyboard reaches it.

StatusDot
  status: 'live' | 'auto'
  label?: string // Leave it out inside the legend, where the word stands next to it.
```
<!-- /Props -->

## How it looks and behaves

- `radius-pill`, `text-xs`, weight-medium, `space-2` side padding, `leading-ui` tall.
- Neutral (`surface-muted`, ink-2): *Off*. Paused (`surface` with a `line-strong` ring, ink-2): *Paused*, copy a person took offline. Warning (`warning-soft`/`warning`): *Needs review*, *Too early*, counts in the nav. Positive (`positive-soft`/`positive`): *Live*. Negative (`negative-soft`/`negative`): *Rejected*. Info (`info-soft`/`info`): **Auto**, copy the system writes itself from the template. System (`system-soft`/`system`): the engine's own decisions, such as *Shown* in the reach table.
- **Status dot** (`status-dot`, `dot-sm`): the compact form in dense lists, `positive` for Live and `info` for Auto. Only beside a legend that names it, and labelled for screen readers.
- **The reason** (`title`) shows in a Tooltip. The pill then takes focus, for the keyboard; it still can't be pressed.
- Status colours mean status only; never use them to tell series or categories apart.
- **In code** the `status` is the meaning, never the colour: `live`, `review`, `auto`, `paused`, `rejected`, `warning` (*Too early*, a waiting count), `engine` (*Shown*), `off` (*Off*, *Not now*).
- **An experiment:** *Running* is `live`, *Ended* is `off`, the *Winner* is `engine`, *Too early* is `warning`. Name a winner only when both sides have enough views.

## Do and don't

### Do

- Say the state in one or two words.
- Pick the `status` by its meaning.
- Give the reason in `title` when the word raises a question.

### Don't

- Make it something people can press.
- Use its colours to tell series or categories apart.
- Put it on a product card.
