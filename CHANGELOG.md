# Changes

## 0.3.4 – 2026-12-30

- **Two habits measured on the finished page.** `references/measure.js` in the Skill runs in the open page and finds rows of equal cards that only claim something, and how much of the page lies in cards. The audit reads code and could not see either.
- The initials in the example pages can be read again: dark on a pale ground instead of white on amber.

## 0.3.3 – 2026-12-28

- When one of the two addresses says that a component is not there, the other one is asked before `update` believes it. In 0.3.2 a copy that was behind for some minutes was enough to stop everything with “was not found”.
- A file is asked for up to eight times, not six.

## 0.3.2 – 2026-12-28

- **A shaky connection no longer stops an update.** One component is a dozen small files, and one that did not arrive stopped all of it. Every file is now asked for again, up to six times, and ours also from a second address.
- The website and the components are at `holdfast.yihuanliu.com`. The old address goes on working, so nothing in your project has to change.

## 0.3.1 – 2026-12-28

- **`init` moves you up.** Run from a newer version it now brings the fixed version in `package.json`, the Skill and the rules along, and keeps what you changed in them. Before, it left the old command in place, and `update` went on being the old one.
- `update` says when a newer version of holdfast-ui is out. Until now only `status` did.
- `add data-grid` without the prefix says that it is one of ours, and how to write it.

## 0.3.0 – 2026-12-28

43 new components, a page layout for dashboards, and the twelve from before now move and have more depth. Nothing you already use changes its name or its props.

- **Under your hand:** `fine-slider`, `number-scrub`, `wheel-picker`, `color-picker`, `segmented`, `hold-button`, `slide-confirm`, `pour-menu`, `action-bar`, `main-action`.
- **Entering and choosing:** `code-input`, `date-range`, `command-menu`, `tag-input`, `file-drop`, `ghost-text`, `search-field`.
- **Numbers, pictures, sound:** `stat-tile`, `trend-chart`, `range-histogram`, `activity-grid`, `usage-meter`, `compare-slider`, `image-viewer`, `wave-player`.
- **Lists and finding your way:** `data-grid`, `sortable-list`, `tree-view`, `change-log`, `toast-stack`, `selection-bar`, `step-track`, `session-tide`, `avatar-stack`, `tip-group`.
- **Agent screens:** `prompt-box`, `diff-review`, `answer-stream`, `tool-call`, `code-block` with a terminal, `message-actions`, `question-card`, `context-meter`.
- **`page-dashboard`**, new: a band of figures, one main chart, a narrow column of what needs you, and a table, all worked out from the same orders. The other five layouts were built again around it: a frame with a workspace, search, pinned things and usage; a list with views, bulk actions and the open row beside it; a form with its sections and a live preview; settings that offer to save only what changed; a console in three columns. Every new prop is optional.
- They bring no new npm packages: dragging, charts, dates and springs are written for them, in three more small shared files, `lib/holdfast-ui/use-drag`, `chart` and `plate`.
- **For the Skill:** every component has a short file of its own, so an AI reads the two or three it needs instead of one long list.
- **Movement that explains the change.** An approved card folds up into its record. The highlight of a run, a pager or a list slides to the next one. Ticks are drawn, numbers roll, conditions close the gap when one goes. Everything lands like a spring, nothing performs on arrival, and with reduced motion every change is simply there. What the keyboard starts is simply there. No animation library: two small shared files, `lib/holdfast-ui/animate` and `lib/holdfast-ui/surface`.
- **Tray and sheet.** What is read lies on a raised sheet, what is pressed stays on the tray below: `approval-card`, `plan-review`, `run-timeline`, `confirm`, `adaptive-dialog`, `page-form`, `page-settings`.
- Buttons get richer on hover instead of paler, and give way when pressed.
- `search-select` marks what you typed in the names it found.
- **One thing of its own.** Rules take mistakes away, they do not make a product recognisable. The Skill now asks for one signature that comes from the product's own work, and keeps it in a `SIGNATURE.md` that later pages follow. We tried it: `tests/trials/README.md`, round 2, with its weak spots.
- The Skill also starts from what is on the page instead of a list of parts, names the first ideas everybody has and what to do instead, ends with looking at the pictures, and says how to learn from other websites without copying them (`references/looking.md`).
- **Find out what the person means by good.** The Skill now lets people point at real websites before anything is drawn, shows the first screen alone, and has somebody who knows nothing say what the picture says.
- **Where things go.** A new chapter of the standard, L1–L7: where the search stands, where the “new” button, what a toolbar does when it gets narrow, what happens after forty rows were ticked. Worked out from the guidelines of Apple, Google, Microsoft and IBM, in our words, each rule with its source. `references/placement.md` in the Skill lays whole screens out by it, and says how to really read those four sites: two of them send an empty page to anything that does not run JavaScript.
- The standard: 27 new rules, 62 in all. S9 is for the first screen of a page that should convince somebody. D1–D8 are the habits that give a page away as made by a machine, M5 is for what the keyboard starts, T5 and W5 for type and words. P6 for the tray, M4 for movement, S5–S8 for how a page is laid out (near means together, twelve columns, three skeletons, what belongs together touches), T4 for links without underlines, A7 for files. On the website most rules are drawn, as they look when followed and when not.
- `audit` finds four more things: an arrow after a label, small spaced-out capitals above a heading, text or shadows in a colour gradient, and things that move or grow when the pointer is over them. The one headline of a landing page may now be as large as the standard allows.
- `flush` on `data-grid`, `trend-chart` and `run-timeline`, for panels that have an edge of their own. `headingLevel` on `run-timeline`, `scroll` on `wheel-picker`, `disabled` on `Tip`.
- **Fixed:** `approval-card` ignores a press that comes right after it moved, and now says so; after scrolling by hand it is ready almost at once. `date-range` handed back the old days to a page that only listened to `onValueCommitted`. `remove` took the examples inside a Skill for users of the component and refused. `add` wrote variables into your stylesheet that our theme already brings. Chart colours were missing in projects that had none.
- **Fixed, in what 0.2.0 had as well:** In Safari `run-timeline` could end up beside the current step, or stop following: the browser scrolled after the moving list. `page-settings` brought an old error back after the changes had been undone.
- The theme's green is a touch darker (`#087440`): with a colourful accent, a green tag on a tray fell just short of 4.5 to 1.
- `page-list`: with only one or two things to do with a row, they stand in the row and not in a menu. Give every action an `icon` for that. On a phone the whole page can be ticked at once.
- The website was built again. Its first screen has a cast made of our own parts: one of them holds on to the button that is yours and takes every update that comes. The layouts are shown one at a time, and a page that did not get all its files asks for them again.

## 0.2.0 – 2026-12-23

A new look, and one fix that matters. Props and names stay the same, except for two new options.

- **Fixed: a fast second press could do the work twice.** Between an action coming to its end and the screen showing it, `approval-card`, `ConfirmDialog` with an async `onConfirm`, `plan-review` with an async `onRun`, and `pager` with an async `onLoadMore` took another press. Each now does it once. This was in 0.1 as well, so please update.
- The theme is new: a white ground, near-black buttons, colour kept for status and data, three steps of depth. It lives in one stylesheet and changes no shadcn/ui part. If you use the theme, `update` replaces the old one, unless you edited it.
- Redrawn: `approval-card`, `run-timeline`, `plan-review`, `status-tag`, `confirm`, and the notices of `data-view`. The pause button of `run-timeline` is now an icon in the title line.
- `run-timeline`: steps take a `time`, shown at the right.
- `form-row`: `labelPosition="apart"` for settings, with the control at the far end and a line between rows.
- The five layouts were refined: a quieter table head, no grey card feet, the same distance under every page title. In `pager` the current page is no longer as loud as the main button.
- The standard: `rounded-2xl` for panels that hold cards, `shadow-xl` for what floats highest, and a page that shows the rules instead of only writing them down.
- `theme` and `init --accent`: a colourful accent now also tints the selected item and the soft grounds, and comes with the same finish as the default theme.
- The website is new.

## 0.1.1 – 2026-12-23

- `update`: two elements at the same place that upstream swapped are told apart by their contents, also when their class names only look alike. Before, your change could end up on the other one.
- `update`: a file that still looks the way it was published, never formatted, is merged and not turned away.
- `audit` names the command that finds the original of a part it could not compare.

## 0.1.0 – 2026-12-23

First version.

- Twelve components: `async-button`, `confirm`, `data-view`, `filter-bar`, `pager`, `form-row`, `adaptive-dialog`, `status-tag`, `search-select`, `approval-card`, `run-timeline`, `plan-review`.
- Page layouts: `page-shell`, `page-list`, `page-form`, `page-settings`, `page-console`.
- The design standard, the Skill, `init`, `uninit` and `audit`.
- `add`, `remove`, `track`, `status`, `update` and `resolve` for any shadcn-style component.
- `theme`: a light and dark theme from one colour, with readable text.
- The website and the registry are published only after every test has passed.
