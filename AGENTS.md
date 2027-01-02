# Working on Mavera

Start here before any UI work. This file only points; the rules live in the files it names.

## Pick the job

| You are asked to | Use the skill |
|---|---|
| Design, build or extend a screen | [`mavera-design-screen`](.claude/skills/mavera-design-screen/SKILL.md) |
| Review a screen, a design or a pull request | [`mavera-review-screen`](.claude/skills/mavera-review-screen/SKILL.md) |
| Add or change a component, variant, block or token | [`mavera-add-component`](.claude/skills/mavera-add-component/SKILL.md) |

If your tool doesn't load skills by itself, open the file and follow it.

## Work from the top layer down

Stop at the first layer that fits.

1. **Recipe**, a whole task: `design/recipes/README.md`
2. **Block**, components already combined: `src/blocks/`
3. **Component:** choose in `design/INDEX.md`, then read `design/components/<Name>.md`
4. **Token**, only when you build or change a component: `design/tokens.json`, by usage note

If nothing fits, don't improvise. Say what is missing and propose it. Once agreed, write the guideline first, then the code.

## Look things up

| For | Read |
|---|---|
| Voice, layout, type, colour roles | `design/README.md` |
| Which colours may carry text on which grounds | `design/contrast.json` |
| How the system is built and enforced | `DESIGN.md` |
| Banner logic, copy, guardrails | `README.md` under How it works, `src/engine/` |

## Before you finish

- `npm run lint:system` after every UI edit: hand-made copies of components, unknown variants, raw values, incomplete guidelines, contrast. Each finding names what to use instead.
- `npm run index` after changing a guideline.
- `npm run check`: everything CI runs except the browser tests.

Fix the screen, not the check. If you add or change anything in `design/components.json`, `design/tokens.json` or `design/contrast.json`, list it in your summary.
