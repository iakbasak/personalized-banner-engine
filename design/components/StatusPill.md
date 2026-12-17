# StatusPill

A one- or two-word state, always as a word, never colour alone.

- `radius-pill`, `text-xs`, weight-medium, `space-2` side padding, `leading-ui` tall.
- Neutral (`surface-muted`, ink-2): *Off*. Paused (`surface` with a `line-strong` ring, ink-2): *Paused*, copy a person took offline. Warning (`warning-soft`/`warning`): *Needs review*, *Too early*, counts in the nav. Positive (`positive-soft`/`positive`): *Live*. Negative (`negative-soft`/`negative`): *Rejected*. Info (`info-soft`/`info`): **Auto**, copy the system writes itself from the template. System (`system-soft`/`system`): the engine's own decisions, such as *Shown* in the reach table.
- **Status dot** (`status-dot`, `dot-sm`): the compact form in dense lists, `positive` for Live and `info` for Auto. Only beside a legend that names it, and labelled for screen readers.
- Status colours mean status only; never use them to tell series or categories apart.
