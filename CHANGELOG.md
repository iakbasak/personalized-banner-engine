# Changelog

All notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Design system

- `AGENTS.md`: one entry point that sends an AI agent to the right guideline and a working example.
- `Button` is now a component with fixed variants and sizes. It replaces 17 hand-written copies; nothing changes on screen.
- `src/blocks/`: a layer for ready-made combinations, starting with `AttentionCallout`.
- Button and AttentionCallout guidelines say when to use them and what to use instead.
- `npm run lint:system` (Tokenrails) fails on hand-written copies of components, unknown variants and raw values. It runs in `npm run check` and CI.

## [1.0.0] - 2026-12-17

The first release. Built between 15 and 17 December 2026.

### Engine

- Rule engine with five cases checked in priority order, a decision trace for every decision, and consent handling.
- Copy resolution: reviewed copy from the library, otherwise a deterministic template; the editorial banner when no case fits.
- Guardrails for generated copy: length, invented offers, absolute claims, surveillance tone, naming the product.
- Banner colour derived from the product's shade and darkened until white text passes 4.8:1.

### Storefront

- Home with the personalised hero slider, product tabs, a routine bundle and a shade quiz.
- Category pages that open with a vertical personalised banner.
- *Why am I seeing this?* with the signal, its timing, the data used and an opt-out.

### Admin

- Overview: date range, *Needs attention*, stat cards against a 10% holdout, daily trend, sortable table by case with bar tooltips.
- Preview: every shopper on every page, rendered with the real components.
- Cases: compact rule editor, *Who gets it right now* with the selected shopper's banner.
- Copy: a library of every case × product, with search, status filter, live EN/TR preview and a review gate.

### Design system

- Mavera: 241 tokens with usage notes, 15 type styles and 30 documented components, mirrored from a Claude Design System.
- Build-time token check that fails on any raw value in the stylesheet.
- A public design system page (`#/system`): every token, type style and component, read live from `tokens.json` and the guidelines.
- Design system tests: usage notes, aliases, compiled CSS in sync, no undefined custom properties, every guideline listed.

### Project

- `npm run check` in CI before every deploy to GitHub Pages; MIT licence, Dependabot, editor and Node version files.
- Tests: 100 unit tests (Vitest) and an end-to-end suite (Playwright) with an axe WCAG 2.1 AA scan of every page on desktop and a 390px phone.

[Unreleased]: https://github.com/iakbasak/personalized-banner-engine/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/iakbasak/personalized-banner-engine/releases/tag/v1.0.0
