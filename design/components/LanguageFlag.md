# LanguageFlag

The flag of a copy variant's language, so a list of variants can be scanned by language at a glance.

**Also called:** flag, language marker
**Belongs to:** admin

## Use it when

- A language is named and people scan for it.

## Use something else

| When you need | Use |
|---|---|
| A country, a market or a currency | words |
| Switching language | SegmentedControl |

## In code

```tsx
<Flag lang="tr" /> Turkish
```

<!-- Props: written by `npm run index` from the TypeScript. Edit the code, not this. -->
```ts
Flag
  lang: Lang
```
<!-- /Props -->

## How it looks and behaves

- `flag-width` × `flag-height` (20 × 14, 3:2), `radius-2xs`, with a `line` hairline ring so white parts hold their edge on white.
- Colours are tokens: `flag-gb-blue`, `flag-gb-red`, `flag-tr-red`, `flag-white`. Flags keep their official colours and are used for nothing but language.
- Used where a language is named: the NowPreview columns and the language headings above a copy set's variants. Not on each variant, which the heading already places.
- Always beside the language name; the flag carries `role="img"` with the language as its label.
- English uses the British flag and Turkish the Turkish flag. Add a language by adding its flag here first.

## Do and don't

### Do

- Put the language's name beside it.
- Mark the heading of a group of variants.

### Don't

- Use it for a country, a market or a currency.
- Repeat it on every variant under that heading.
