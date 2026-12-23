# Changes

## 0.2.0 – 2026-12-23

A new look. Behaviour, props and names stay the same, except for one new optional prop.

- The theme is new: a white ground, near-black buttons, colour kept for status and data, three steps of depth. It lives in one stylesheet and changes no shadcn/ui part. If you use the theme, `update` replaces the old one, unless you edited it.
- Redrawn: `approval-card`, `run-timeline`, `plan-review`, `status-tag`, `confirm`, and the notices of `data-view`. The pause button of `run-timeline` is now an icon in the title line.
- `run-timeline`: steps take a `time`, shown at the right.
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
