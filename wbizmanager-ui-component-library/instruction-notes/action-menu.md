## When to use
The "⋯" menu at the end of a table row, list row or record header.

## Order
View, Edit, then related actions (Duplicate, Receive payment, Send), then **destructive actions last in red** after a divider.

## Rules
Destructive actions open a confirmation `Modal`. Don't put more than ~6 items.

In a `PageHeader` or panel header, use `variant="header"` so the "⋯" matches the height and border of the secondary buttons beside it. Keep `row` (the default) in tables and cards.

## On phones
Opens as an action sheet from the bottom over a dim backdrop, with taller rows. In a PageHeader use `variant="header"`.
