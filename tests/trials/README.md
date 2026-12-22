# Does the Skill make a difference?

One round, 23 December 2026. Eighteen fresh sub-agents (Claude Sonnet 5.6), each alone in a fresh copy of the same small app, each given one plain request in Chinese. Nine projects had been set up with `init --theme`, nine had not. Nothing else differed.

This imitates how Claude Code loads things: every agent was told to read the project's `CLAUDE.md` and `AGENTS.md`, look at the names and descriptions of the Skills, and read a Skill when it fits. It is not the real program, and no other model or tool was tried.

- `brief.md`: what every agent was told, word for word. Paths and names of machines are left out.
- `requests.json`: the three requests, and the three that were used to tune the Skill beforehand. The person who wrote the Skill had not seen the first three.
- `metrics.spec.ts`: the browser tests that measured the results. They break the network on purpose and look at what the page does.
- `result.json`: every run, every verdict, also the failed ones.
- `existing-sites.md`: three older sites that were converted with the Skill.

The measuring tests were corrected once after the first look at the results, because they did not recognise some ways of saying "it failed" and some ways into a page. The correction was made by someone who did not write the Skill, applied to all eighteen, and is listed in `result.json`.
