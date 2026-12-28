## Density
11.5px muted headers on a light header row; 12.5px cells; 7px × 10px padding; 1px row dividers; selected rows light blue.

## Rules
- Always inside a `TableCard`. The table sizes to its rows; it never stretches to fill the page.
- The record-name column is `primary` (dark, medium). People and companies get an `AvatarLabel`.
- Money and counts are right-aligned with tabular numbers.
- Document numbers that open a record are blue links. Overdue dates are rose with a second line ("Overdue by 5 days").
- Status column uses `StatusPill`; last column is the "⋯" `ActionMenu`.
- **Tables that can be downloaded are always `selectable`** (tickboxes), so a selection can be downloaded from the `BulkBar`. Toolbar Download saves the whole filtered view.
- Selectable tables pair with a `BulkBar`. Clicking a row opens the record in a `SidePanel`; that row stays highlighted.
- Every table has loading, empty (nothing yet) and no-results states.

## Motion and loading
- Pass `flashKeys` with the id of a row that was just added or edited: it glows light blue for about 1.5s, then settles. Don't flash rows on load or on filter.
- Ticked rows tint with a 120ms fade; the BulkBar drops in over the toolbar.
- `loading` shows skeleton rows under the real headers (true = 5 rows, or a number). Sorting and paging never animate row order.

## On phones
Each row becomes a stacked item: name top left (`mobile: 'title'`, defaults to the primary column), status top right (`'end'`, defaults to a column keyed `status`), the rest as a details line (`'meta'`). Hide what a phone doesn't need with `'hide'`, merge columns with `mobileRender` ("08:41 – 17:30"), and drop the label in front of a tag or a value that explains itself with `mobileBare`. Row tickboxes aren't shown.
