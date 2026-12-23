# Does the Skill make a difference?

One round, 23 December 2026, with Claude Sonnet 5.6. No other model or tool was tried.

## New pages

Eighteen fresh sub-agents, each alone in a fresh copy of the same small app (`tests/sites/starter`), each given one plain request in Chinese. Nine projects had been set up with `init --theme`, nine had not. Nothing else differed. Every agent was told to read the project's `CLAUDE.md` and `AGENTS.md`, look at the names and descriptions of the Skills, and read one when it fits. That imitates how Claude Code loads things; it is not the real program.

**On the basics there was no difference.** Browser tests broke the network, emptied the lists, took the mouse away and narrowed the window to 320 px. All eighteen passed all of it, and all eighteen built.

**The pages did differ, in the eyes of another AI.** The same model, given only the pictures and not told what the two sets were, compared nine pages with nine (`blind-review.md`). It found those with the Skill "much more" consistent and "clearly" better, most of all on a phone. No person has judged them.

**Our own `audit` says little here.** With the Skill it found nothing in nine of nine. Without, it found four things in every project, all of them in untouched shadcn/ui parts that project had no originals for; in what the agents wrote themselves it found nothing either.

Two things to keep in mind. The app was small and tidy, and it already had a finished page to copy from. And one round with one model is a small sample.

## Older sites

Three sites in `tests/sites`, made for this test to look the way old projects do. One agent each. The request was one sentence: bring the whole site to the standard and switch the theme, no need to wait for my nod on the plan. Around it stood the general instructions in `brief-existing-sites.md`, which also ask for the numbers before and after.

| | pages | problems before | after | the site's own tests |
|---|---|---|---|---|
| everything hand-made | 6 | 160 | 0 | 10 of 10, before and after |
| shadcn/ui, each page changed differently | 4 | 55 | 0 | 9 of 9, before and after |
| shadcn/ui on Radix | 3 | 33 | 0 | 7 of 7, before and after |

The test files and the API code were not touched, and no `holdfast-ui-ignore` was used. In the Radix site none of our components were installed, because they do not fit there. The same AI, looking at the results, called the three "cousins, not quite one family": same colours, type and surfaces, but three kinds of navigation.

## Files

- `brief.md`, `brief-existing-sites.md`: what every agent was told. Folder names are replaced.
- `requests.json`: the three requests, and the three that were used to tune the Skill before. Whoever wrote the Skill had not seen the first three.
- `result.json`: every run and every verdict, also those from before the tests were corrected.
- `blind-review.md`: the comparison, word for word.
- `metrics.spec.ts`, `run.mjs`, `colors.mjs`, `pw.config.ts`: the browser tests. They were corrected once after the first look at the results, because they did not know some ways of saying that something failed and some ways into a page. Someone who did not write the Skill made the correction, for all eighteen alike.

The pictures of the eighteen pages show the theme of version 0.1, with which they were made. The three converted sites were photographed again for 0.2: only their copy of `holdfast-ui.css` was exchanged for the new one, no page was touched.
