## Density
11.5px muted headers on a light header row; 12.5px cells; 7px × 10px padding; 1px row dividers; selected rows light blue.

## Rules
- Always inside a `TableCard`. The table sizes to its rows; it never stretches to fill the page.
- The record-name column is `primary` (dark, medium). People and companies get an `AvatarLabel`.
- Money and counts are right-aligned with tabular numbers.
- Document numbers that open a record are blue links. Overdue dates are rose with a second line ("Overdue by 5 days").
- Status column uses `StatusPill`; last column is the "⋯" `ActionMenu`.
- Selectable tables pair with a `BulkBar`. Clicking a row opens the record in a `SidePanel`; that row stays highlighted.
- Every table has loading, empty (nothing yet) and no-results states.
