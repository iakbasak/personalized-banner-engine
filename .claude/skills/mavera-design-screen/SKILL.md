---
name: mavera-design-screen
description: Designs or builds a screen, page, section or flow with Mavera's own components, tokens and recipes, in React or on a design canvas. Use when asked to design, mock up, build, extend or lay out anything for Mavera's storefront or admin, or when asked which Mavera component fits. To check a screen that exists use mavera-review-screen; for a component Mavera doesn't have use mavera-add-component.
---

# Design a screen with Mavera

The goal is a screen that looks as if the same person designed all of Mavera: built from what exists, with nothing redrawn.

## 1. Find the system

- **In the repository** (`design/INDEX.md` exists): the files are the truth. Start with `AGENTS.md`.
- **On a design canvas or in chat:** read the Mavera design system: its README, then the Choose a component and Recipes sections, then the README of each component you use. Take its real tokens and styles.
- **You can reach neither:** say so and ask for it. Don't draw Mavera from memory.

## 2. Settle the brief

Write these down in four lines before you build. Choose a sensible default for what is missing and say so; ask only when the answer changes the whole screen.

- **Who and what:** the person, and the one question or task this screen is for.
- **Which face:** storefront (shoppers) or admin (merchandisers). They share tokens but not rules.
- **Recipe:** the closest one in `design/recipes/README.md`. If one fits, follow its order and its Avoid list.
- **Main action:** the one thing people do here, or none.

| | Storefront | Admin |
|---|---|---|
| Colour | black, white and the product's own colour | adds `system` indigo for selection and main actions |
| Main Button | `variant="storefront"` | `variant="system"` |
| Weight | never semibold | semibold for titles and key numbers |
| Status pills, badges | never | StatusPill |
| Voice | warm, brief, to one person | plain and exact |

## 3. Choose components

Work down and stop at the first that fits: recipe, block (`src/blocks/`), component (`design/INDEX.md`), token. Read "Use something else" in each guideline before you commit; these are the pairs most often mixed up:

| Need | Use | Not |
|---|---|---|
| Exactly one of a few | SegmentedControl | ChoiceChips |
| Any number of a few | ChoiceChips | SegmentedControl |
| One setting on or off, at once | Switch (FormField) | SegmentedControl, Checkbox |
| One filter on or off | Checkbox (FormField) | Switch |
| One choice a shopper makes on a store page | SectionTabs | SegmentedControl, which is admin only |
| Filters over an admin page | FilterRow (PageHeader) | FilterBar, which is storefront only |
| A state | StatusPill, never pressable | Button, ChoiceChips |
| Something a person must act on | AttentionCallout | StatusPill, Panel |
| One number | StatCard | Panel, TrendChart |
| Comparing many on the same columns | DataTable | CaseList |
| Opening and editing one of many | CaseList with an editor | DataTable |
| Explaining a banner to a shopper | WhyPopover | DecisionTrace |

If nothing fits, don't improvise a look. Build the rest, mark the gap, and propose the missing piece with mavera-add-component.

## 4. Build

- Every component is a React file with typed props: copy the *In code* example from its guideline and change the data. Don't write its HTML or its classes yourself.
- Use only variants and props that exist. Never pass a look (`className`, `style`) to a component.
- Every value is a token chosen by its usage note, not by being close.
- Real words from the first draft: sentence case, verbs on buttons, no lorem ipsum. Invent no claims, discounts or results.
- Include the states the screen can really have ([recipe: no-answer-yet](../../../design/recipes/no-answer-yet.md)), and the 390px layout.

## 5. Check

In the repository run `npm run lint:system`, then `npm run check`. Fix the screen, not the check. Then look at it, at 1440px and 390px. On a canvas, go through this by eye:

- [ ] Every control is a Mavera component with its real styles; nothing is redrawn.
- [ ] No colour, size or weight that isn't a token.
- [ ] One main action. `system` appears nowhere on the storefront.
- [ ] No state is shown by colour alone. Every disabled Button has its reason beside it.
- [ ] One `h1`, then headings in order. Nothing is cut off or scrolls sideways at 390px.

## 6. Answer

Short, in this order: what you made and where; the recipe and components you used; the choices you made for them; what Mavera was missing; what you checked and what nobody has tested yet. Don't call it accessible because the checks pass.
