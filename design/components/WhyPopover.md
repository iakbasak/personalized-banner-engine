# WhyPopover

The *Why am I seeing this?* link under every personalised banner, and the small popover it opens. It tells the shopper plainly why they see this banner and lets them switch personalisation off.

**Also called:** info popover, tooltip, explanation
**Belongs to:** storefront

## Use it when

- A banner is personalised. It always comes with one.

## Use something else

| When you need | Use |
|---|---|
| A few words about an icon or a label | Tooltip |
| Explaining the engine to a colleague | DecisionTrace |
| Explaining a number in the admin | the hint in Panel or the note in StatCard |
| A message that must be answered | ConfirmDialog, if it can't be undone |

## In code

```tsx
<WhyPopover decision={decision} shopper={shopper} lang="en" onConsent={setConsent} placement="above" align="start" tone="on-colour" />
```

`above`, `start` and `on-colour` are for a vertical banner; under the hero the defaults fit.

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
WhyPopover
  decision: Decision
  shopper: Shopper
  lang: Lang
  onConsent: (v: boolean) => void
  placement?: 'above' | 'below'
  align?: 'start' | 'end'
  tone?: 'light' | 'on-colour'

WhyPicture
  lang: Lang
```
<!-- /Props -->

## How it looks and behaves

- **Trigger:** a muted, underlined `text-xs` link (`text-2xs` in on-inverse at `opacity-soft` on a vertical banner card). It opens on click and closes on Escape, a click outside, or *Got it*.
- **Panel:** `popover-width`, `surface`, `radius-md`, `shadow-popover`, with a `caret` arrow turned `turn-caret`, `popover-offset` from the link; enters over `duration-enter` with `ease-out`. It opens below the hero slider (right-aligned) and above a vertical banner card (left-aligned).
- **Content, in order:**
  1. Title: *Why you're seeing this* (`text-md`, weight-medium).
  2. **Reason:** one sentence naming the signal with its timing, e.g. "You tried 007 Bold Red in virtual try-on 3 days ago and haven't added it to your bag yet."
  3. **Detail:** one or two sentences saying why that leads to this suggestion and what happens next, e.g. "Once you buy it, this banner goes away."
  4. **Footer:** `text-sm` ink-muted text above a `line` hairline: what data is used ("only what you do on Mavera: orders, try-ons and the products you view; camera images from try-on aren't used") and the case's cooldown in days.
  5. **Actions:** an underlined *Turn off personalisation* (or *Turn on…*) link, and a small primary *Got it* pill.
- **Tone:** factual and calm. This is the only place the signal is named; banner copy itself never mentions it.
- **States:** a case matched; personalisation off (reason only, explains the effect of turning it on); and nothing fits the page (says the banner is the same for everyone).

## Do and don't

### Do

- Name the signal and when it happened.
- Say what happens next: *Once you buy it, this banner goes away.*
- Let the shopper switch personalisation off right there.

### Don't

- Show a personalised banner without it.
- Explain the engine. That is the DecisionTrace.
- Leave out which data is used.
