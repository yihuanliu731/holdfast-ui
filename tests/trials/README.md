# Does the Skill make a difference?

The first round was on 23 December 2026, with Claude Sonnet 5.6. No other model or tool was tried. Two smaller ones are at the end.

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

# Round 2: does it look like anybody's in particular?

24 December 2026, Claude Sonnet 5.6, after reading ten public repositories that teach taste to an AI. Two requests in which looks are the point: a first page for the owner of a business, and a page that introduces the product to strangers (`round-2/request-*.txt`). One fresh agent per page, set up as in the first round. Another agent of the same model saw only the pictures, without names, and ranked them.

| | overview | introduction |
|---|---|---|
| no Skill | 2nd | 1st |
| the Skill as it was | 3rd | 3rd |
| the Skill with the new rules (section D, a look at the pictures) | 1st | 2nd |

So the new rules helped a little, and on the page for strangers the agent without any Skill did best. The judge called the differences visible, not large, and said of all six: cover the name, and nobody knows whose they are.

That is what "One thing of its own" in `SKILL.md` is for. It asks for one signature that comes from the product's work, and for a `SIGNATURE.md` that later pages follow. The first wording gave an example from bookkeeping, both agents copied it, and those two runs were thrown away. With examples from other trades, compared with "no Skill" and "the Skill as it was":

| | overview | introduction |
|---|---|---|
| no Skill | 2nd | 2nd |
| the Skill as it was | 3rd | 3rd |
| the Skill as it is now | 1st, "clearly" | 1st, "clearly" |

The judge remembered both: red bars that all run into one line called today, and a board on which that line can be dragged. It also said what is still missing: a language that goes through the whole page, not one strong picture on an ordinary one.

After that the Skill was changed once more: one object on the first screen, how to look at other sites first (`looking.md`), five lines before any movement, and the components grew from 43 to 52. So it was tried again, with two fresh agents and a fresh judge, against the same pictures of "no Skill" and "the Skill as it was":

| | overview | introduction |
|---|---|---|
| no Skill | 2nd | 2nd |
| the Skill as it was | 3rd | 3rd |
| the Skill as it is in 0.3.0 | 1st, "visible" | 1st, "clearly" |

Of the six, the judge granted a look of its own to the introduction only, and half of one to the overview. Both fall back to ready-made cards on the second screen. One sentence against that went into the Skill afterwards and has not been tried.

Small numbers: one run per page, one model, and the judge is that model too. No person has judged them.

# Round 3: are things where people look for them?

28 December 2026, Claude Sonnet 5.6. For the new chapter "Where things go" (L1–L7) and `placement.md`. One request, `round-3/request.txt`: a page for the orders of the day, with search and filters, a new order, and forty of them ticked and marked as paid. It names what is needed and not where to put it. Three fresh agents, one page each: no Skill, the Skill of version 0.2.0, and the one of 0.3.0. The little app had 127 orders.

| | no Skill | 0.2.0 | 0.3.0 |
|---|---|---|---|
| search at the top left of the table | yes | yes | yes |
| one button for a new order, at the end of the title row | yes | yes | yes |
| on a phone, under the thumb | no | no | yes |
| ticked rows change the foot of the table into what can be done | a bar of its own | a bar of its own | yes |
| the arrow only on the column that is sorted | cannot be sorted | cannot be sorted | yes |
| columns can be moved, resized, hidden | no | no | yes |
| more than this page at once | yes | yes | yes |
| on a phone, the whole page at once | yes | yes | no |
| lines written for the page | 529 | 525 | 407 |

So most of L1–L5 is what a good model does anyway when it has only one page to think about. What the Skill added is the phone, the table, and less code to look after. It also got in the way in three places. Our own list could not tick a whole page on a phone. With fifty rows the bar for the ticked ones waited below the last of them, out of sight. And on a phone the button for a new order kept floating above that bar. The agent wrote its own styles around the last two. All three are changed in the components now, in the same version, so the third column shows what was there before that.

One run each, one request, and the table was filled in by whoever wrote the rules.
