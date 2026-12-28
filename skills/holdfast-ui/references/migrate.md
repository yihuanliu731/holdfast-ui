# Bringing an existing site to the standard

The person gets the same site, doing the same things, with one look. If something works differently afterwards, that is a mistake.

## 1. Find out what kind of project it is

- **React, Tailwind v4, shadcn/ui with a `base-*` style:** all of this file.
- **React, Tailwind v4, no shadcn/ui:** set it up first (`npx shadcn@latest init`, Base UI, Nova). Ask before you do. Then all of this file.
- **shadcn/ui with Radix:** theme, rules and words. Keep its own `components/ui`. Say that using our components means moving to Base UI first, and that this is a separate job. Do not start it. Where the tables below name one of ours, write it once in the project's own `components/` from the Radix parts, and use that everywhere: one file for loading, empty and failed with a retry, one for a button that shows its work. How ours behave, and their source, is at `https://yihuanliu731.github.io/holdfast-ui/c/<name>.md`.
- **Tailwind v3:** rules and words only, no theme.
- **Anything else:** the rules on words, states and layout only. Keep the project's own colours and type.

## 2. Measure

- Run the tests that exist and note the result. Run the build.
- `npx --no-install holdfast-ui audit --json > audit-before.json`
- Take a picture of every page at 1440 and 390, light and dark if it has both. Note the data, the filters and how far it was scrolled: the pictures afterwards have to show the same, or they cannot be compared.
- Write down up to three things the old site does well: a layout people know, a colour that means something, how much fits on one screen. They must not get worse.

## 3. Write a plan, and wait

One list: every page, what changes on it, what stays. Shared pieces first (frame, buttons, dialogs), then page by page, simplest first. Name anything you are unsure about. **Start only when the person agrees.**

## 4. Theme

`npx --no-install holdfast-ui init --theme`, then build. It lists the changes and asks; without a terminal add `--yes`, once the person has agreed to the plan. Take the pictures again. Radius and colours change everywhere at once, also on pages you have not touched, so look for anything that broke. One commit.

## 5. One page at a time

| You find | Put there |
|---|---|
| a hand-made button | `Button`, or `AsyncButton` when the click takes time |
| `window.confirm`, or a home-made "are you sure" | `confirm` |
| `alert` | a toast, or an error next to where it happened |
| a hand-made modal, drawer or overlay | `AdaptiveDialog` |
| a label, an input and an error next to each other | `FormRow` |
| `if (loading) …; if (error) …` | `DataView` |
| a page that shows nothing when loading fails | `DataView` with a retry |
| a search box and some selects over a list | `FilterBar` |
| page numbers | `Pager` |
| a coloured word for a state | `StatusTag` |
| two date fields | `DateRange` |
| a file input with a list below it | `FileDrop` |
| a table with its own sorting, checkboxes or column widths | `DataGrid`, and `SelectionBar` for what is done to several rows |
| a drag library for one list | `SortableList` |
| home-made toasts | `ToastStack` |
| a chart library for one line | `TrendChart`, or `StatTile` for a single number |
| a hex colour or `gray-500` | the variable that means the same |

For each page: change it, type check, build, run the tests, run `audit`, look at the four pictures next to the old ones, commit. Flatter is not better: if the new page has lost what made the old one easy to recognise, bring that back. If a test fails, the page is wrong, not the test.

## 6. Finish

- The three audit numbers before and after, and why anything is left.
- Pictures before and after.
- What you noticed but did not change: wording that breaks the rules, missing features, odd logic.

## Never

- Change business logic, requests, routes or stored data.
- Change the person's words. Suggest better ones in the summary.
- Delete, skip or loosen a test.
- Move code into `components/ui`, or add an ignore, to make the audit quiet.
