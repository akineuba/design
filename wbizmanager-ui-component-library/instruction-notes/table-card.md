## The standard list pattern
One card, in this order:
1. `SummaryStrip` (optional, list pages only)
2. `Tabs` (variant table) for fixed subsets
3. `TableToolbar`: search + FilterChips left; Columns / Download right
4. `BulkBar` replaces the toolbar while rows are selected (count, total, actions)
5. `Table`
6. `Pagination`

## Rules
- The card is as tall as its rows. Don't put other cards beside a TableCard; it takes the full width.
- "New …" for the records goes in the PageHeader, not the toolbar.
