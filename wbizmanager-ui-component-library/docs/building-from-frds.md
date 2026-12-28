# Building pages from FRDs

How to turn a Functional Requirements Document (FRD) into wBiz screens with this library, for designers,
developers and AI tools.

## 1. List the screens
Read the FRD's user stories and functional requirements and write down every screen they imply:
- **Collections of records** ("view all invoices", "filter leave requests") → a **list page**.
- **One record** ("view employee profile", "see invoice history") → a **detail page**, or a **SidePanel** if the record is small and opened from a list.
- **Create / edit** ("create a pay run", "edit customer") → a **SidePanel** form (a full page only for documents with line items).
- **Monitoring** ("see payroll costs by month", "KPIs for the module") → a **dashboard / overview**.
- **Small lookups created inline** ("add a new tax code while creating a bill") → a **quick-add Modal** from the Select.

## 2. Place each screen in the menu
Pick the module and page in the NavMenu (module › page › sub-page, three levels at most). Reuse existing modules.
The breadcrumb follows the menu path.

## 3. Pick the page type and its skeleton
| Type | Skeleton |
|---|---|
| Dashboard | `PageHeader` → `Grid cols="4"` of `StatCard` → `Grid cols="2-1"` (chart + summary/highlight) → `Grid cols="2"` or `"3"` (lists, breakdowns, activity) |
| List page | `PageHeader` (with "New …") → `TableCard` (SummaryStrip → Tabs → Toolbar → Table → Pagination) → `SidePanel` on row click |
| Detail page | `DetailHeader` → `PageTabs` → `Grid cols="main-side"` (details left, summary card right) → further `Grid` rows |
| Form | `SidePanel` with `PanelSection`s; footer red Cancel + primary |

See the matching screen under **Sample Screens** and start from it.

## 4. Map requirements to components
| The FRD says… | Use |
|---|---|
| Statuses / workflow states | `StatusPill` (kind by meaning) and, for approvals, `ProgressTimeline` |
| "Filter by …" | `FilterChip` per field; fixed status subsets as table `Tabs` |
| "Search for …" | `SearchInput` first in the toolbar |
| Bulk actions | Selectable `Table` + `BulkBar` |
| Row actions | `ActionMenu` (View, Edit, related, destructive last) |
| Totals of the list | `SummaryStrip` |
| KPIs / trends | `StatCard` (dashboards only), `BarChart`, `LineChart` |
| Shares of a total | `BreakdownBar` |
| Limits / balances | `ProgressBar` |
| Record facts | `DescriptionList` in a `Card` |
| History / audit | `ActivityTimeline` |
| Attachments | `FileUpload` + `DocumentTile` |
| Warnings and blockers | `Callout` |
| Confirm a destructive action | `Modal` with a red main action and a secondary dismiss |

## 5. Cover every state
For each screen list: loading, empty (nothing yet), no results, error, permission-limited (hidden or disabled
actions with a reason) and long content (truncate names, wrap descriptions).

## 6. Check against the rules
Before review, go through **UI Rules**: one page type, one summary pattern, symmetrical grids, blue only for
primary/active, pastel everything else, red Cancel, no tabs inside cards, tokens only.

## 7. When something is missing
If no component fits, design it generically (named for what it is) and add it to the library:

- Put it in its own folder under **`src/new-components/<Name>/`**, not `src/components/`. That keeps
  everything made for an FRD in one place until it has been reviewed.
- Give it stories titled `New Components/<Name>` so it shows in its own **New Components** section of Storybook.
- Write an Instruction Note (`instruction-notes/<kebab-name>.md`) and export it from `src/index.ts`.
- Note it in the FRD hand-off.

Once a new component has been reviewed and used on more than one screen, it can move to `src/components/`.
