# wBiz UI rules

The rules every redesigned or new wBizManager screen follows. They come from the approved new direction (the
wBiz HR and website style blended with the component library) and the agreed rules of the old library that still
apply. Each component's Docs page has a shorter Instruction Note with its own rules.

---

## 1. Page frame
1. **Every screen is `AppShell`:** NavMenu on the left, a 52px TopBar, and the page in `Page` (20px × 24px padding, 12px between sections).
2. **One menu for the platform**, three levels at most (module › page › sub-page). It is defined once in `src/navigation/menu.tsx` and rendered by `AppNavMenu`; new screens are added there, inside an existing module. Active module = blue; active page = grey. Find in menu (`/`) searches every page.
3. **TopBar** holds the breadcrumb, search, Tour, theme, notifications and the user. The logo lives in the NavMenu. Page actions never go in the top bar.

## 2. Page types
Pick the type first; it decides the header, the summary pattern and the layout.

| Page type | Examples | Header | Summary pattern | Body |
|---|---|---|---|---|
| **Dashboard / overview** | Payroll dashboard, Sales overview, Accounts overview | `PageHeader` | Row of 3–4 **StatCards** | Grids of chart and list cards |
| **List / work page** | Invoices, Pay runs, Timesheets, Bank reconciliation | `PageHeader` | **SummaryStrip** inside the TableCard | One full-width `TableCard` (a chart row above it is allowed on hybrid pages like Attendance) |
| **Detail page** | Employee, Invoice, Customer | `DetailHeader` + `PageTabs` | A side **summary Card** (Balance due, Leave balance) | `Grid cols="main-side"` |
| **Form** | Create / edit a record | inside a `SidePanel` | — | Fields in `PanelSection`s |

## 3. Summary figures: three patterns, never mixed
4. **StatCards: dashboards and overviews only.** Cross-topic headline numbers, compared over time, each linking to its page. 3 or 4 in a row, equal width, first row under the header.
5. **SummaryStrip: list and work pages only.** Totals of the records in the table, in the top of the TableCard above the tabs. Follows the tab and filters. 2–4 segments, no icons, no trends, at most one breakdown bar.
6. **Detail pages use neither.** Key figures go in a side Card (Balance due, Leave balance).
7. **A page never has both StatCards and a SummaryStrip.**
8. **HighlightCard (solid blue) only when genuinely necessary:** the single next action that matters most (next pay run). Most pages have none; never more than one.

## 4. Layout and symmetry
9. **Cards only sit side by side inside a `Grid`.** Cards in a row share a height; column edges line up; no ragged bottoms or dead space under cards.
10. **Use the presets:** `4` / `3` for stat rows, `2` for equal pairs, `2-1` for a wide chart plus a summary, `main-side` (1.6fr / 1fr) for detail pages.
11. **When one column needs two cards, use `Stack`** so the column matches its neighbour's height.
12. **Merge small related cards** rather than stacking short ones (one Details card with a two-column DescriptionList, not Personal + Employment cards).
13. **Keep inline visuals compact** (attendance day strip 22px, progress bars 6px) so content, not padding, sets the row height. **Percentages in table rows use a `Meter`:** the half-circle gauge when the rate itself is the point (attendance, utilisation; one gauge column per table at most), the bar for progress towards a total or limit (budget used, onboarding done). Same props, so a column swaps by `variant` alone; colour comes from thresholds (blue fine, soft amber warning, soft rose critical). Labelled progress in cards stays a `ProgressBar`.
14. **Tables size to their rows**; a TableCard never stretches to fill the page and takes the full width.

## 5. Colour
15. **Blue (#0070FF) is the only saturated colour.** It marks primary actions, links, the active tab and module, selected states and the main chart series.
16. **Every other colour is pastel**, from the tokens (green, amber, rose, violet, sky, grey): fills for charts and bars, tinted backgrounds with darker ink for pills, tags and badges.
17. **Colour follows meaning, sparingly:** money in green, waiting amber, overdue / money out rose, leave sky, people violet. Neutral splits use the blue scale. Don't colour things just for variety.
    **Icons on pages are blue.** IconBadges in tables, lists, timelines, document tiles, detail headers and empty states use `brand`. Give an icon a colour only when the icon itself carries the metric or status it sits next to and nothing else in the row says it (a payment received in a timeline, an overdue invoice in a list with no pill, a bank account that needs matching). If a StatusPill already gives the status, the icon stays blue. Summary cards (StatCard) keep their metric colours, and destructive or status UI (danger menu items, ConfirmDialog, Toast, Callout) keeps its own.
18. **Status pills are chosen by meaning** (done green, waiting amber, failed or late rose, in motion blue, not started grey, special violet). The same status looks the same everywhere.
19. **Avatars are solid colour circles with white initials**, colour picked from the name. The signed-in user is neutral grey.
20. **Dark mode** uses neutral greys (never navy) and the same tokens; never hard-code colours.

## 6. Tabs and switching views
21. **Tabs are plain text with a blue underline.** No pills, no counts (counts live in the SummaryStrip).
22. **Table tabs sit inside the TableCard**, above the toolbar, for fixed subsets (All / Draft / Paid).
23. **Record tabs (`PageTabs`) sit full width under the DetailHeader**, on the page background.
24. **Never tabs inside a card.** A card switches its view with a 28px `Select` in its header (period, metric).

## 7. Tables and lists
25. **The TableCard order is fixed:** SummaryStrip → Tabs → Toolbar (search, FilterChips; Columns / Download right) → Table → Pagination. A BulkBar replaces the toolbar while rows are selected. **Every table that can be downloaded has tickboxes** (`selectable`), so people can download just the rows they pick: Download in the BulkBar saves the selection, Download in the toolbar saves everything in the current view.
26. **Density:** headers 11.5px muted, cells 12.5px, 7px × 10px padding, 1px dividers; selected rows light blue.
27. **The record-name column is dark and medium weight;** people and companies get an AvatarLabel. Money is right-aligned. Document numbers that open a record are blue links. Overdue dates are rose with a second line.
28. **Row actions live in the "⋯" menu:** View, Edit, related actions, then destructive actions last in red.
29. **Filters are FilterChips** (dashed "+ Field", solid when applied). Fixed subsets are tabs, not filters. Any change returns to page 1.
30. **Every table has loading, empty (nothing yet) and no-results states** (`EmptyState`).

## 8. Actions, panels and modals
31. **One primary button per area** (page header, panel, modal, bulk bar). Page actions: primary last, at most three.
32. **Cancel, Close, Discard and Reject are red** (`destructive`). Footers are right-aligned: red dismiss, then the primary. When the main action is itself red (Void, Delete), the dismiss is `secondary`, so only one button is red.
33. **Records are viewed, created and edited in a right-hand `SidePanel`** over the list; view and edit share the panel. After saving: close, refresh, highlight the row.
34. **Small values are quick-added in a centred `Modal`** (e.g. "Add new customer" from a Select). One layer at a time, plus quick-add.
35. **Destructive actions are confirmed** in a Modal that names the action and record and says whether it can be undone.
36. **Side panel sizes:** `sm` 400px for short flat forms, `md` 460px for most records, `lg` 600px for two-column forms and line items. Long forms are split into `Accordion` sections, with the first open. A panel opened from a panel replaces it and shows a back arrow.
37. **Popups (`Popover`) are for settings and pickers**: Filters, Columns, date pickers, report options. They have Cancel (red) and Apply, changes are a draft until Apply, and only one is open at a time. Lists of actions use `ActionMenu`.
38. **Confirmations use `ConfirmDialog`**: verb + noun on the confirm button ("Delete customer"), never "Yes". Reject and Void ask for a reason.
39. **`Toast` confirms what just happened**, top centre just under the top bar, with one action at most (View, Undo). Problems that need fixing stay on the page.
40. **Records move forward only through the current step's action** (Submit, Approve, Pay), shown with a `ProgressTimeline`. Completed steps record who and when; rejecting sends the record back with the reason.

## 9. Forms
41. **Labels sit above fields**, sentence case, no trailing colon; required fields have a red asterisk.
42. **Controls are 32px** (28px in card headers and toolbars).
43. **Record dropdowns are searchable and end with "Add new …"**, which quick-adds without leaving the form.
44. **Validate on blur and on save;** errors say how to fix the problem. Settings that apply immediately use a Switch; choices saved with a form use a Checkbox.
45. **Use the most specific field:** MoneyInput for money, NumberInput (with a unit) for counts and %, DatePicker / DateRangePicker for dates, PhoneInput, PasswordInput, MultiSelect for several values, RichTextField only for customer-facing text, and LineItems for document lines. See Forms › Input types.
46. **Dates read "12 Oct 2024"** and ranges "1 – 31 Oct 2024"; weeks start on Monday. Money shows ₦ with thousands separators, right-aligned.

## 10. Type and density
47. **Inter.** Page title 22px / 650 / tight tracking; card title 13.5px semibold; body 13px; captions 11.5px; table 12.5px.
48. **Every piece of text is a named text style** (Foundations › Typography, `Text` / `Heading`): page-title, panel-title, section-title, card-title, body, table, label, caption, overline, figure. Never set sizes by hand. One page-title per page.
49. **Cards:** white, 1px border, 12px radius, ~14px padding. **Gaps:** 12px everywhere.
50. **Numbers are shortened in cards** (₦15.2M) and exact in tables and documents (₦1,250,000).

## 11. Motion
51. **Calm but slightly expressive.** Motion answers what the person just did (pressed, opened, moved, saved) or shows where something came from. Use the tokens: `duration-instant` 120ms (hover, press, ticks), `fast` 180ms (menus, popovers, tooltips, toasts, tab underline), `base` 280ms (panels, modals, accordions, menu drill-down), `exit` 160ms, `slow` 720ms (charts and meters drawing in). Curves: `ease-out` for anything arriving, `ease-in` for anything leaving, `ease-spring` (a slight overshoot) for small pop-ins only. Exits are always quicker than entrances.
52. **Interactions always animate:** buttons press to 97%; the tab underline slides to the new tab; menus and popovers drop from their trigger; side panels slide in from the right and modals scale up from 97% over a fading backdrop, and both leave faster; accordions animate their height; the menu's sub-pages slide in from the right and back slides in from the left; collapsing or expanding the menu eases its width in and out (`base`, `ease-in-out`) while the section panel fades in; on phones the menu drawer slides in (`ease-out`) and slides back out faster (`exit`, `ease-in`); a ticked row tints and the BulkBar drops in; a row that was just added or edited glows light blue for a moment (`flashKeys`).
53. **Page entrances play on the first visit only.** Give `Page` its `entrance` id: the first time it opens in a session, sections fade up in reading order (cards 45ms apart), then bars grow, lines draw, meters and progress bars fill. Coming back shows the page at rest. Filtering, sorting, paging and switching tabs never replay it, and **numbers never count up**.
54. **Loading uses skeletons, not spinners, in cards and tables.** A skeleton has the shape of what's coming (`SkeletonStatCard`, `SkeletonCard`, `Table loading`), keeps the real titles and headers, and the content fades in when ready (`Loadable`). Spinners are only for buttons that are busy.
55. **Never animate** while someone types, row order on sort or paging, anything longer than about 700ms, or anything that loops (except a skeleton's shimmer). With reduced motion turned on, everything simply appears.

## 12. Phones
56. **One breakpoint: 768px (`md`).** Below it the layout is for phones; at and above it, everything is as described above. Design the desktop screen first, then check it at 390px wide (the Phone viewport in the toolbar).
57. **The shell folds away.** The NavMenu leaves the page and opens as a drawer from the TopBar's menu button. The TopBar keeps only the menu button, the logo mark, search (as an icon), notifications and the avatar. The breadcrumb, Tour and the light/dark switch are hidden. Page padding drops to 16px.
58. **Everything becomes one column.** Grid presets stack in reading order; a SummaryStrip goes two by two; page and record actions wrap under the title; choice tiles put the icon above the label.
59. **Tables become stacked rows.** Each row shows its name top left, its status top right and a short line of details underneath. Use the column's `mobile` setting to say which is which and to hide what a phone doesn't need. Use `mobileRender` to merge columns ("08:41 – 17:30" instead of separate In and Out). Row tickboxes are left out on phones, because bulk actions and downloads are desktop tasks.
60. **Panels come from the bottom or fill the screen.** Popovers (filters, columns, date pickers) and "⋯" menus open as bottom sheets over a dim backdrop. Side panels fill the screen. Modals and confirmations stay centred with 16px margins. Toasts stay at the top centre.
61. **Touch targets are at least 36px tall,** and nothing relies on hover: actions that appear on hover on desktop (like removing a line) are always visible on phones.

## 13. Building
62. **Use the library's components and tokens only**: no raw hex values or pixel sizes. Icons come from `src/icons` (Lucide) only.
63. **Reuse before building.** If a screen needs something new, build it generically (named for what it is, not the feature) and add it here with an Instruction Note.
