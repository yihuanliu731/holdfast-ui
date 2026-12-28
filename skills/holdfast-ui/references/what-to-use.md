# What to use for what

Version 0.3.0. Look the need up here before writing any interface code.

| You need | Use | Note | Install |
|---|---|---|---|
| Click and wait for a result | **async-button** (holdfast-ui) | Save, send, export, retry. | `npx --no-install holdfast-ui add @holdfast-ui/async-button` |
| The one button that makes something new | **main-action** (holdfast-ui) | At the end of the title row; floats at the bottom on a phone. | `npx --no-install holdfast-ui add @holdfast-ui/main-action` |
| Any other button | button (shadcn/ui) | `default` once per screen, then `outline`, `ghost`. | `npx --no-install holdfast-ui add button` |
| Ask before deleting, or before anything else is lost for good | **confirm** (holdfast-ui) | List what will be lost in `consequences`. | `npx --no-install holdfast-ui add @holdfast-ui/confirm` |
| Something dangerous that is done often, without a dialog each time | **hold-button** (holdfast-ui) | For one thing at a time. If a lot is lost, still use `confirm`. | `npx --no-install holdfast-ui add @holdfast-ui/hold-button` |
| One final step: pay, publish, send | **slide-confirm** (holdfast-ui) | Once per page. | `npx --no-install holdfast-ui add @holdfast-ui/slide-confirm` |
| Load something: a list, a page, a card | **data-view** (holdfast-ui) | Loading, empty, no match, failed, refreshing. | `npx --no-install holdfast-ui add @holdfast-ui/data-view` |
| Search and filter a list | **filter-bar** (holdfast-ui) | Becomes one button with a draft on phones. | `npx --no-install holdfast-ui add @holdfast-ui/filter-bar` |
| One search field, for a page or the whole product | **search-field** (holdfast-ui) | Shrinks to an icon where room is short; sits at the thumb on a phone. With conditions next to it: `filter-bar`. | `npx --no-install holdfast-ui add @holdfast-ui/search-field` |
| Get anywhere by keyboard | **command-menu** (holdfast-ui) | ⌘K. Everything in it can also be reached without it. | `npx --no-install holdfast-ui add @holdfast-ui/command-menu` |
| Page through a list, or load more | **pager** (holdfast-ui) | Page numbers when the total is known, load more otherwise. | `npx --no-install holdfast-ui add @holdfast-ui/pager` |
| A field in a form | **form-row** (holdfast-ui) | Around Input, Textarea, Select, Checkbox or `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/form-row` |
| Try out a value while looking at the result | **fine-slider** (holdfast-ui) | Size, opacity, speed. Mark the recommended value with `home`. | `npx --no-install holdfast-ui add @holdfast-ui/fine-slider` |
| A number people know | **number-scrub** (holdfast-ui) | Amounts, sizes, counts. It takes sums such as `12*3`. | `npx --no-install holdfast-ui add @holdfast-ui/number-scrub` |
| A time of day | **wheel-picker** (holdfast-ui) | `TimeWheel`. Best on phones. | `npx --no-install holdfast-ui add @holdfast-ui/wheel-picker` |
| A colour | **color-picker** (holdfast-ui) | `ColorField` in a form. It says whether text on it can be read. | `npx --no-install holdfast-ui add @holdfast-ui/color-picker` |
| A code from a message | **code-input** (holdfast-ui) | It checks by itself when the last digit is in. | `npx --no-install holdfast-ui add @holdfast-ui/code-input` |
| Several short words: tags, recipients | **tag-input** (holdfast-ui) | Paste a whole list at once. | `npx --no-install holdfast-ui add @holdfast-ui/tag-input` |
| A range on a scale: price, duration | **range-histogram** (holdfast-ui) | Shows how much there is in each part before one chooses. | `npx --no-install holdfast-ui add @holdfast-ui/range-histogram` |
| Pick one from a long or remote list | **search-select** (holdfast-ui) | Under about seven options, use `select`. | `npx --no-install holdfast-ui add @holdfast-ui/search-select` |
| Edit something without leaving the page | **adaptive-dialog** (holdfast-ui) | `center` for a short task, `side` for a longer form next to its list. More than about eight fields: a page of its own. | `npx --no-install holdfast-ui add @holdfast-ui/adaptive-dialog` |
| Show a state: paid, failed, running | **status-tag** (holdfast-ui) | For a plain label such as a category, use `badge`. | `npx --no-install holdfast-ui add @holdfast-ui/status-tag` |
| An agent asks for permission | **approval-card** (holdfast-ui) | Stays in the page, never a popup. | `npx --no-install holdfast-ui add @holdfast-ui/approval-card` |
| Follow a long run step by step | **run-timeline** (holdfast-ui) | Pause and resume included. | `npx --no-install holdfast-ui add @holdfast-ui/run-timeline` |
| Review a plan before it runs | **plan-review** (holdfast-ui) | Approve or skip each step. | `npx --no-install holdfast-ui add @holdfast-ui/plan-review` |
| Put things in order by hand | **sortable-list** (holdfast-ui) | Up to about fifty. More: sort by a column. | `npx --no-install holdfast-ui add @holdfast-ui/sortable-list` |
| Folders, or anything inside something else | **tree-view** (holdfast-ui) | Four levels are easy to follow, eight are the limit. | `npx --no-install holdfast-ui add @holdfast-ui/tree-view` |
| A task in several steps | **step-track** (holdfast-ui) | Three to eight. What was entered stays when going back. | `npx --no-install holdfast-ui add @holdfast-ui/step-track` |
| Write to an AI | **prompt-box** (holdfast-ui) | The draft comes back if sending fails. | `npx --no-install holdfast-ui add @holdfast-ui/prompt-box` |
| Show an AI’s answer while it is written | **answer-stream** (holdfast-ui) | With sources, if there are any. | `npx --no-install holdfast-ui add @holdfast-ui/answer-stream` |
| Go through changes to a text or to code | **diff-review** (holdfast-ui) | Accept or reject piece by piece. | `npx --no-install holdfast-ui add @holdfast-ui/diff-review` |
| Ask somebody to choose, before an agent goes on | **question-card** (holdfast-ui) | Yes or no to one action is `approval-card`. | `npx --no-install holdfast-ui add @holdfast-ui/question-card` |
| Under an answer: copy, write again, rate, compare versions | **message-actions** (holdfast-ui) | `answer-stream` has the first three already. | `npx --no-install holdfast-ui add @holdfast-ui/message-actions` |
| Which tools an agent used, with what result | **tool-call** (holdfast-ui) | For the steps of a longer job: `run-timeline`. | `npx --no-install holdfast-ui add @holdfast-ui/tool-call` |
| Code to read, or what a command printed | **code-block** (holdfast-ui) | `Terminal` for output. For a change: `diff-review`. | `npx --no-install holdfast-ui add @holdfast-ui/code-block` |
| How much room a conversation has left | **context-meter** (holdfast-ui) | A quota that starts again: `usage-meter`. | `npx --no-install holdfast-ui add @holdfast-ui/context-meter` |
| Who changed what, and taking it back | **change-log** (holdfast-ui) | It shows what else would be undone, before it is. | `npx --no-install holdfast-ui add @holdfast-ui/change-log` |
| Something is about to run out, and one press renews it | **session-tide** (holdfast-ui) | A login, a reserved seat, an edit lock. | `npx --no-install holdfast-ui add @holdfast-ui/session-tide` |
| Guess the rest of a sentence while it is written | **ghost-text** (holdfast-ui) | For sending messages with files and commands: `prompt-box`. | `npx --no-install holdfast-ui add @holdfast-ui/ghost-text` |
| Page frame and navigation | sidebar (shadcn/ui) | `page-shell` puts it together. One frame for the whole site. | `npx --no-install holdfast-ui add sidebar` |
| Where am I | breadcrumb (shadcn/ui) | From the second level down. | `npx --no-install holdfast-ui add breadcrumb` |
| Tabs inside a page | tabs (shadcn/ui) | Parts of a page that each have a heading. The same data seen another way: `segmented`. | `npx --no-install holdfast-ui add tabs` |
| Pick one of two to five, all in sight | **segmented** (holdfast-ui) | A setting or a way of looking at something. More than about seven: `search-select`. | `npx --no-install holdfast-ui add @holdfast-ui/segmented` |
| A table to read | table (shadcn/ui) | Numbers right-aligned. On phones, show cards instead, or let the table scroll inside its box. | `npx --no-install holdfast-ui add table` |
| A table to work in: sort, select, resize, edit | **data-grid** (holdfast-ui) | With `bulkActions` it brings the bar for the ticked rows along. Do not add `selection-bar` yourself. | `npx --no-install holdfast-ui add @holdfast-ui/data-grid` |
| Do something with several selected things that are not in a `data-grid` | **selection-bar** (holdfast-ui) | It asks before deleting by itself. | `npx --no-install holdfast-ui add @holdfast-ui/selection-bar` |
| Say that it worked | **toast-stack** (holdfast-ui) | Only when the place where it happened is gone. Otherwise `async-button` already says it. | `npx --no-install holdfast-ui add @holdfast-ui/toast-stack` |
| A row of buttons for what is open or shown | **action-bar** (holdfast-ui) | Folds into “More” by itself when it gets narrow. | `npx --no-install holdfast-ui add @holdfast-ui/action-bar` |
| A menu of actions | dropdown-menu (shadcn/ui) | Dangerous ones last, with `confirm`. | `npx --no-install holdfast-ui add dropdown-menu` |
| A menu or a choice that should be noticed | **pour-menu** (holdfast-ui) | Once on a screen. Everywhere else `dropdown-menu` and `select`. | `npx --no-install holdfast-ui add @holdfast-ui/pour-menu` |
| A short explanation on hover | tooltip (shadcn/ui) | Never the only place where something important is said. | `npx --no-install holdfast-ui add tooltip` |
| Hints for a whole row of icon buttons | **tip-group** (holdfast-ui) | One hint that moves along, with the shortcut in it. | `npx --no-install holdfast-ui add @holdfast-ui/tip-group` |
| On or off, takes effect at once | switch (shadcn/ui) | If it only counts after saving, use `checkbox`. | `npx --no-install holdfast-ui add switch` |
| Pick a date, or from one day to another | **date-range** (holdfast-ui) | `mode="single"` for one day. For a known date such as a birthday, an `Input type="date"`. | `npx --no-install holdfast-ui add @holdfast-ui/date-range` |
| Upload files | **file-drop** (holdfast-ui) | Say the limits before, not after. | `npx --no-install holdfast-ui add @holdfast-ui/file-drop` |
| One important number | **stat-tile** (holdfast-ui) | Say what it is compared with. `StatRow` puts several in one block. | `npx --no-install holdfast-ui add @holdfast-ui/stat-tile` |
| A chart of something over time | **trend-chart** (holdfast-ui) | Up to three lines. Give the main number as text as well. Bars, pies and the rest: `chart` from shadcn/ui, colours from `chart-1` to `chart-5`. | `npx --no-install holdfast-ui add @holdfast-ui/trend-chart` |
| How much of a limit is used | **usage-meter** (holdfast-ui) | Name the kinds, and say when it starts again. | `npx --no-install holdfast-ui add @holdfast-ui/usage-meter` |
| What happened on which day of the year | **activity-grid** (holdfast-ui) | For a pattern, not for exact numbers. | `npx --no-install holdfast-ui add @holdfast-ui/activity-grid` |
| Pictures, to look at closely | **image-viewer** (holdfast-ui) | Every picture has an `alt`. | `npx --no-install holdfast-ui add @holdfast-ui/image-viewer` |
| Before and after | **compare-slider** (holdfast-ui) | Both at the same size and from the same place. | `npx --no-install holdfast-ui add @holdfast-ui/compare-slider` |
| A voice message or a recording | **wave-player** (holdfast-ui) | Offer the words as text next to it. | `npx --no-install holdfast-ui add @holdfast-ui/wave-player` |
| Long text with formatting | your own, by the rules | Body `text-base`, at most 72 characters wide, headings from the scale. Code in `font-mono` on `bg-muted`. |  |
| A person | avatar (shadcn/ui) | Always with the name next to it, and initials when there is no picture. | `npx --no-install holdfast-ui add avatar` |
| Several people | **avatar-stack** (holdfast-ui) | The rest behind “+5”, with their names. | `npx --no-install holdfast-ui add @holdfast-ui/avatar-stack` |
| Sign in | your own, by the rules | One centred card, `max-w-sm`: `form-row` twice, one `async-button`. Errors above the button, never as a popup. |  |
| Nothing here fits | your own, by the rules | Build it from the closest shadcn/ui part, with variables and sizes from the scale only, and leave a comment at the top: `not covered by the standard`. |  |
