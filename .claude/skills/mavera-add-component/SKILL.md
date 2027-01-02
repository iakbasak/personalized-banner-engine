---
name: mavera-add-component
description: Plans and adds a component, variant, block or token to the Mavera design system, guideline first, then code, registry and checks. Use when Mavera lacks something a screen needs, such as a date picker, a side panel or a file upload, or when asked to add, extend, rename or document a part of Mavera. To use what exists, use mavera-design-screen.
---

# Add to Mavera

A component is done when a person or a model who has never seen it picks it at the right moment and uses it correctly without asking.

## 1. Prove it is needed

Search `design/INDEX.md`, including "Also called". Take the smallest answer:

1. It exists. Show where, and stop.
2. Existing components together do it: that is a **block** (`src/blocks/`), or a **recipe** if it is a whole task.
3. An existing component needs one more **variant**.
4. It needs a new **token** only.
5. It is a new **component**. Name the two closest ones and say why neither fits.

## 2. Plan, then wait for a yes

Show this and stop. Nothing is built before the person agrees: a wrong component spreads to every screen after it.

```
Name, and what else people call it:
In one sentence:
Belongs to: storefront, admin or both
Use it when:
Use something else when:          (at least two, each naming the component)
Variants, and why each exists:
States:                            hover, focus, selected, disabled with its reason, empty
Built from:                        existing components and tokens; new tokens, if any
HTML element and keyboard:         the native element first
At 390px:
Rules the code can enforce:        so nobody has to remember them
```

## 3. Build in this order

1. **Guideline:** `design/components/<Name>.md`. Summary, **Also called**, **Belongs to**, *Use it when*, *Use something else*, *In code*, then how it looks and behaves, naming tokens, and last *Do and don't*, two or three short rules each. Copy the shape of `design/components/SegmentedControl.md`.
2. **Tokens, if any:** in `design/tokens.json` with a usage note. A colour that carries text also gets a pair in `design/contrast.json`. Then `npm run tokens`.
3. **Styles:** in `src/ds/mavera.css`, tokens only, under a comment with its name.
4. **Code:** `src/components/<Name>.tsx`. Write `interface <Name>Props` with a comment on every prop that isn't obvious: tools show those to the next agent. Make wrong use impossible where you can:
   - a closed list of variants, named by meaning (`review`), never by look (`yellow`);
   - no `className` or `style`;
   - a required prop for what people forget, such as a label.
5. **Registry:** in `design/components.json`: `usage` ending in `Guide: design/components/<Name>.md`, `import`, `files`, `props`, `example`, and `owns`, the classes only this component may use.
6. **The other side of each pair:** add the new component to "Use something else" in the guidelines it gets confused with.
7. **Show it:** a live example in `src/views/docs/Example.tsx`, a row in `DESIGN.md` and a line in `design/README.md`. Update the component count in `DESIGN.md`, `README.md` and the tests.
8. `npm run index`, then `npm run check`.

## 4. Prove that it holds

- Draw the component by hand in a scratch file and run `npm run lint:system`: it must complain and name yours. Delete the file.
- Look at its page, `#/system/<name>`, at 1440px and 390px, and reach it with the keyboard.
- Replace the hand-made copies already in the code, and compare those screens before and after.

## 5. Answer

What you added and why nothing existing fitted; the decisions the person should look at; what was checked; what is still untested. List every token, variant and registry entry you added or changed.
