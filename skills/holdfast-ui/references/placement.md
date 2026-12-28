# Where things go

People find a search field, a “new” button or the actions of a table where a thousand other products have put them. This is not the place for ideas of your own: put your ideas into the signature. The rules are L1–L7 in [standard.md](standard.md). This page says how to lay a screen out by them, and where to look when they do not say enough.

## By screen

| Screen | From the top |
|---|---|
| A list or table | Title, and at the end of that row the one `main-action`. Below it, left: the search of this list, then its conditions (`filter-bar`). The table. The pager. When rows are ticked, the bar with what can be done to them takes the place of the foot |
| One open thing: a document, an order, an image | Its name, then an `action-bar`: what is done most, a line, sharing, a line, what loses work. The main button at the end |
| A form | One column. The button that finishes it at the end of the form, not at the top of the page. Leaving it goes next to it, quieter |
| The whole product | Search everything: in the top bar or at the top of the sidebar, and ⌘K. It is a different field from the one above a table, and says so |

## On a phone

| On a wide screen | On a phone |
|---|---|
| `main-action` at the end of the title row | floats at the bottom end. Give the box that scrolls the class `mainActionSpace`, so that the last row can be scrolled free of it |
| `search-field` for a list, above it | `dock="bottom"`: above the keyboard while typing. The search inside `filter-bar` and `page-list` stays above the list; leave it there and do not add a second one |
| conditions in a row | one button that opens them |
| `action-bar` with words | icons, the rest in “More” |
| actions that come with the pointer | always there |
| bulk actions in the foot of the table | the same bar at the bottom of the screen; `main-action` goes away until nothing is ticked any more. Both do so by themselves |

## When the rules do not say enough

Look it up. Four companies have written down what they found out, and the page is short. Read the one that fits the platform, take the decision from it and not the look: colours, corners and type stay ours. When two of them disagree, the platform decides (a phone app: Apple or Google; work with a lot of data: IBM; an office tool: Microsoft).

**Make sure you have really read it.** Two of the four send an empty page to anything that does not run JavaScript. If what you got is a line about JavaScript, you have read nothing: do not go on from memory. Use the address in the last column, open the page in a browser, or say that you could not read it.

| Question | Page | To read it without a browser |
|---|---|---|
| Search: where, how | [Apple, Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) | `https://developer.apple.com/tutorials/data/design/human-interface-guidelines/search-fields.json` |
| Tabs at the bottom, sidebars, sheets, alerts, menus | Apple, the same address with `tab-bars`, `sidebars`, `sheets`, `alerts`, `menus` | the same, with the other name |
| The button that makes something new | [Material 3, Floating action button](https://m3.material.io/components/floating-action-button/guidelines) | none: it needs a browser |
| Navigation on a tablet | [Material 3, Navigation rail](https://m3.material.io/components/navigation-rail/guidelines) | none |
| Toolbars | [Fluent 2, Toolbar](https://fluent2.microsoft.design/components/web/react/core/toolbar/usage) | the page itself |
| Side panels, messages across the page, navigation | Fluent 2: `drawer/usage`, `messagebar/usage`, `nav/usage` | the page itself |
| Tables: sorting, ticking, many rows at once | [Carbon, Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) | the same address with `.md` at the end |
| Forms, filters, empty states, loading, notifications | Carbon: `https://www.carbondesignsystem.com/building-blocks/core/patterns/` and `forms`, `filtering`, `empty-states`, `loading`, `notifications` | the same, with `.md`; the list of all pages is `https://carbondesignsystem.com/llms.txt` |

Checked on 2026-12-28. What you learn there and use more than once belongs into this project's own notes, in your own words, with the address.
