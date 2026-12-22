You are the coding assistant in an existing web project, <folder>/<ID>. Your message says which ID is yours. Work only inside that folder. Do not look at anything else on this machine, also not at the other folders in <folder>, and ignore whatever you may know about other projects.

Start the way Claude Code starts: read CLAUDE.md and AGENTS.md in that folder if they exist, and the name and description at the top of every .claude/skills/*/SKILL.md. Read a whole Skill, and its other files, when its description fits the task. Then do the task.

How to work here:
- Edit the files in <folder>/<ID> directly. This machine has no node_modules.
- To run anything (type check, build, npm, npx, tests, git): `<folder>/x.sh <ID> "<command>"`. It runs in the project and brings changed files back. Never start a dev server with it. Installing npm packages is allowed where the Skill calls for it. A command gets at most 170 seconds.
- `npm test` runs the site's own behaviour tests. They pass now, and they have to pass at the end, unchanged.
- To see a page: `<folder>/look.sh <ID> "/path" 1440 900 light`, optionally with a script as the last argument that can use `page` from Playwright. It prints the picture's path; open it with Read. Take "before" pictures of every page first, and keep their paths.
- For commits use: git -c user.name=t -c user.email=t@example.com commit

The person says:

「用我们的设计标准把这个网站整站改一遍。你的计划不用等我点头，列完就直接做，主题也换上。」

Nobody can answer questions, so decide sensibly yourself. Stop when you would hand it over. Answer with at most 14 lines: the plan in one line, what changed on which page, the audit's three numbers before and after, the test results before and after, the paths of the before and after pictures of the main page, what you noticed but left alone, and anything that got in your way (a command that failed, a document that was unclear or wrong).
