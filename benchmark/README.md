# Does an AI agent build better with Mavera?

Rules for agents are easy to write and hard to trust. This benchmark gives agents real tasks, then lets a script judge the result in a browser.

## Result, 2 January 2027

Claude Sonnet 5.6, four tasks, two runs per task on each version: 16 runs.

| | Before | After |
|---|---|---|
| Builds and passes the repository's own checks | 8 of 8 | 8 of 8 |
| Right component for each need | 48 of 48 | 48 of 48 |
| Raw colours, sizes or weights; hand-made controls; WCAG 2.1 violations; console errors | 0 | 0 |
| Pages that needed new CSS classes | 2 of 8 | **0 of 8** |
| Pages with content off-screen on a phone | 2 of 8 | **0 of 8** |
| Lines of markup and CSS written, all 8 runs | 1,265 | **804** (36% fewer) |
| Tokens per run, average of the 6 uninterrupted runs | 115,000 | 120,000 |
| Time per run, same 6 runs | 4 min 53 s | 5 min 45 s |

*Before* is commit `44ada54`: tokens, 30 written guidelines and a token check, but 16 components existed only as CSS classes and there was no entry point for agents. *After* is commit `b066cc5`: every component is a typed React file, with an index, recipes, skills and the system check.

**What it shows**

- The agent picked the right components with both versions. Good guidelines were already enough for that, and these four tasks don't separate the two.
- What changed is how much it had to write, and what it got for free. A store page took about 42 lines instead of 121 and 212. Tables fitted a phone without the agent doing anything.
- It got no cheaper or faster. Agents read more, and wrote less.
- On *delete a copy variant*, the new version wrote slightly **more** code (102 and 117 lines against 86 and 95). Mavera has no confirmation dialog in either version, so there was nothing to reuse. All four runs named the missing dialog, and none drew one.

| Lines written, run 1 and 2 | Before | After |
|---|---|---|
| [Campaigns](tasks/campaigns.md): a list and an editor | 160, 148 | 109, 117 |
| [Experiments](tasks/experiments.md): a report with a sortable table | 230, 213 | 134, 142 |
| [New in](tasks/new-in.md): a store page with a filter and a bag | 121, 212 | 41, 42 |
| [Delete a copy variant](tasks/delete-copy.md): something Mavera lacks | 86, 95 | 102, 117 |

**How far to trust it**

- Two runs per task is a small sample, with one model. Read the direction, not the decimals. Three runs were planned; the third round was stopped early and isn't counted.
- The designers of the system wrote the tasks. They and the checks were fixed in a commit before the runs, and no agent had seen them. Three other tasks (`tasks/dev-*.md`) were used for practice and aren't counted.
- Agents in both groups could see a note that lists this repository's AI instructions, and were told to ignore it. If it leaked, it helped *before*, so the real gap may be larger.
- A usage limit interrupted four runs, two in each group. They went on from where they stopped; their time and tokens are left out.
- *After* already had a bag and a reusable FilterBar. That explains much of the gap on *New in*, and it is the point of a design system, not a trick of the test.
- The script flagged one hand-made surface in *before*. It was Mavera's own empty state, in a place the script hadn't visited, so the table doesn't count it.
- Nobody rated how the pages look, and no merchandiser used them.

Since then, the gaps the agents named have been closed: an action row in the Editor, *Clear filters* under an empty grid, statuses for an experiment, and a phone layout for AttentionCallout. The confirmation dialog, a danger button and Undo have been added too. Those changes came after the test and were not measured.

## How it works

1. Each run gets a fresh copy of the repository under a neutral name, with [the same prompt](prompt.md) and one [task](tasks). It isn't told which version it has.
2. [`checks.mjs`](checks.mjs) says what a good answer contains, in terms of Mavera's CSS classes. They are the same in both versions, so both are judged alike.
3. [`score.mjs`](score.mjs) reads the diff, builds the app, opens the page at 1440px and 390px, and counts. It compares how every control and surface looks with every look Mavera has; one that matches nothing was drawn by hand.
4. Every number is in [`results.json`](results.json).

## Run it

Make a copy of the repository without `benchmark/`, run `npm ci && npm run build`, and commit it as the first commit of its own git repository. Copy that once per run, give an agent the prompt with the task filled in, then:

```bash
node benchmark/score.mjs campaigns /path/to/run /path/to/untouched-copy /path/for/screenshots
```

The task is `campaigns`, `experiments`, `new-in` or `delete-copy`. Run `npx playwright install chromium` once first.
