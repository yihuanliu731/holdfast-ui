# What to use for what

Version 0.1.0. Look the need up here before writing any interface code.

| You need | Use | Note | Install |
|---|---|---|---|
| Click and wait for a result | **async-button** (holdfast-ui) | Save, send, export, retry. | `npx --no-install holdfast-ui add @holdfast-ui/async-button` |
| Any other button | button (shadcn/ui) | `default` once per screen, then `outline`, `ghost`. | `npx --no-install holdfast-ui add button` |
| Ask before deleting, paying, or anything that cannot be undone | **confirm** (holdfast-ui) | List what will be lost in `consequences`. | `npx --no-install holdfast-ui add @holdfast-ui/confirm` |
| Load something: a list, a page, a card | **data-view** (holdfast-ui) | Loading, empty, no match, failed, refreshing. | `npx --no-install holdfast-ui add @holdfast-ui/data-view` |
| Search and filter a list | **filter-bar** (holdfast-ui) | Becomes one button with a draft on phones. | `npx --no-install holdfast-ui add @holdfast-ui/filter-bar` |
| Page through a list, or load more | **pager** (holdfast-ui) | Page numbers when the total is known, load more otherwise. | `npx --no-install holdfast-ui add @holdfast-ui/pager` |
| A field in a form | **form-row** (holdfast-ui) | Around Input, Textarea, Select, Checkbox or `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/form-row` |
| Pick one from a long or remote list | **search-select** (holdfast-ui) | Under about eight options, use `select`. | `npx --no-install holdfast-ui add @holdfast-ui/search-select` |
| Edit something without leaving the page | **adaptive-dialog** (holdfast-ui) | `center` for a short task, `side` for a longer form next to its list. More than about eight fields: a page of its own. | `npx --no-install holdfast-ui add @holdfast-ui/adaptive-dialog` |
| Show a state: paid, failed, running | **status-tag** (holdfast-ui) | For a plain label such as a category, use `badge`. | `npx --no-install holdfast-ui add @holdfast-ui/status-tag` |
| An agent asks for permission | **approval-card** (holdfast-ui) | Stays in the page, never a popup. | `npx --no-install holdfast-ui add @holdfast-ui/approval-card` |
| Follow a long run step by step | **run-timeline** (holdfast-ui) | Pause and resume included. | `npx --no-install holdfast-ui add @holdfast-ui/run-timeline` |
| Review a plan before it runs | **plan-review** (holdfast-ui) | Approve or skip each step. | `npx --no-install holdfast-ui add @holdfast-ui/plan-review` |
| Page frame and navigation | sidebar (shadcn/ui) | `page-shell` puts it together. One frame for the whole site. | `npx --no-install holdfast-ui add sidebar` |
| Where am I | breadcrumb (shadcn/ui) | From the second level down. | `npx --no-install holdfast-ui add breadcrumb` |
| Tabs inside a page | tabs (shadcn/ui) | For views of the same thing. Two to five. | `npx --no-install holdfast-ui add tabs` |
| Rows and columns | table (shadcn/ui) | Numbers right-aligned. On phones, show cards instead, or let the table scroll inside its box. | `npx --no-install holdfast-ui add table` |
| Say that it worked | toast (shadcn/ui) | Only when the place where it happened is gone. Otherwise `async-button` already says it. | `npx --no-install holdfast-ui add toast` |
| A menu of actions | dropdown-menu (shadcn/ui) | Dangerous ones last, with `confirm`. | `npx --no-install holdfast-ui add dropdown-menu` |
| A short explanation on hover | tooltip (shadcn/ui) | Never the only place where something important is said. | `npx --no-install holdfast-ui add tooltip` |
| On or off, takes effect at once | switch (shadcn/ui) | If it only counts after saving, use `checkbox`. | `npx --no-install holdfast-ui add switch` |
| Pick a date | calendar (shadcn/ui) | In a `popover`, inside a `form-row`. For a known date such as a birthday, an `Input type="date"`. | `npx --no-install holdfast-ui add calendar` |
| Upload a file | your own, by the rules | A `Button` that opens a hidden file input, inside a `form-row`. List each file with its size, its progress and a remove button. Say the limits before, not after. |  |
| A chart | chart (shadcn/ui) | Colours from `chart-1` to `chart-5`. Give the main number as text as well. | `npx --no-install holdfast-ui add chart` |
| Long text with formatting | your own, by the rules | Body `text-base`, at most 72 characters wide, headings from the scale. Code in `font-mono` on `bg-muted`. |  |
| A person | avatar (shadcn/ui) | Always with the name next to it, and initials when there is no picture. | `npx --no-install holdfast-ui add avatar` |
| Sign in | your own, by the rules | One centred card, `max-w-sm`: `form-row` twice, one `async-button`. Errors above the button, never as a popup. |  |
| Nothing here fits | your own, by the rules | Build it from the closest shadcn/ui part, with variables and sizes from the scale only, and leave a comment at the top: `not covered by the standard`. |  |
