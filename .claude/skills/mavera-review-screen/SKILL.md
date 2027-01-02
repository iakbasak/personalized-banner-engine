---
name: mavera-review-screen
description: Reviews a screen, screenshot, design or pull request against the Mavera design system and WCAG 2.1 AA, and returns a short list of problems, each with the exact component, variant or token that fixes it. Use when asked to review, check, audit or critique a Mavera screen, or whether something follows the system. It reports and changes nothing. To build a screen use mavera-design-screen.
---

# Review a screen against Mavera

Find the few problems that matter, prove each one, and name the exact fix. Change nothing until asked.

## 1. Measure before you judge

| You have | Do |
|---|---|
| The code | Run `npm run lint:system` and start from its findings. Then read the code for what it can't see (step 2). |
| A running page | Also press Tab through it, resize to 390px, read names and roles in the accessibility tree. |
| A design you can inspect | Read colours, sizes and styles from the layers. |
| Only a picture | Judge words, order and component choice. Colours and sizes are estimates: say "looks like", never a number. |

## 2. What no tool catches

- **Wrong component, rightly drawn.** Compare each choice with "Use something else" in its guideline: a SegmentedControl where several can be on, a StatusPill people are meant to press, a StatCard with nothing to compare.
- **Wrong face.** `system`, semibold or StatusPills on the storefront. A selling voice in the admin.
- **Emphasis.** More than one main Button in a view. A callout for good news.
- **Words.** "Submit", "Learn more", capitals in titles, invented offers, "we noticed you…". The rules are in `design/README.md` under Content fundamentals.
- **Missing states.** Empty, too little data, switched off, no permission to press: `design/recipes/no-answer-yet.md`.
- **A recipe ignored.** The task is solved in `design/recipes/` and this screen does it another way without a reason.
- **A copy with another name.** Something that looks like a Mavera component but isn't one.

## 3. Keep two kinds of rule apart

Never report a house rule as a WCAG failure.

| Topic | WCAG 2.1 AA | Mavera's own rule |
|---|---|---|
| Text contrast | 4.5:1, or 3:1 from 24px (or 18.66px bold) | the same, and each colour only on the grounds in `design/contrast.json` |
| Marks and focus outline | 3:1 | 2px `focus-ring` with a 2px gap |
| Colour alone | not allowed | a word, an arrow or a mark always comes with it |
| Disabled controls | allowed | only with the reason beside them |
| Sideways scrolling | none at 320px, except tables | none at 390px; tables scroll inside their card |
| One main action, sentence case, token values | no rule | required |

## 4. Rank, then doubt

- **Blocker:** someone can't finish the task, or a shopper sees something false.
- **Serious:** it fails WCAG AA, or uses the wrong component so people misread it.
- **Drift:** it works but leaves the system: a raw value, a hand-made copy, an off-voice label.

Check every finding once more: is it visible, is it in use, does the guideline really say that? Quote the guideline. Drop what you can't support, and don't pad a short list.

## 5. Report

```
Result: one or two sentences. Counts of Blocker, Serious, Drift.

1. Name of the problem (Blocker, Serious or Drift)
   Where:  file and line, or the place on the screen
   What:   what you measured or read
   Why:    who it affects and how
   Fix:    the exact component, variant, token or words
   Rule:   the guideline's path, or the WCAG number

Good: up to three real strengths worth keeping.
Not checked: what this review could not see. Always includes a real screen reader unless a person used one.
```

If the same slip appears three times or more, report it once and suggest the check or guideline that would stop it.
