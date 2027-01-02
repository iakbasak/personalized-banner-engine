# Contributing

Pull requests are welcome, from people and from AI agents.

## Set up

```bash
nvm use && npm ci
npm run dev                          # http://localhost:5173
npx playwright install chromium      # once, for the browser tests
```

## Change something

1. Start at [AGENTS.md](AGENTS.md). It says which guide answers which question.
2. Use what exists: a recipe, then a block, then a component, then a token.
3. If Mavera lacks something, propose it first. Once agreed, write the guideline, then the code. [How to add a component](.claude/skills/mavera-add-component/SKILL.md).
4. Run what CI runs:

```bash
npm run lint:system     # after every UI edit; each finding names what to use instead
npm run check           # lint, system check, formatting, unit tests, build
npm run test:e2e        # flows and accessibility, on desktop and a 390px phone
```

Fix the screen, not the check. Don't edit generated files: `src/ds/tokens.css`, `design/mavera.tokens.json`, `design/INDEX.md`, `public/llms.txt` and the props in the guidelines.

Mavera, its products and its shoppers are fictional. Don't add real customer data, or real brands' images or copy.
