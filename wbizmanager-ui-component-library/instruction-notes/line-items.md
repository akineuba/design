## When to use
The editable rows of a document: invoice and bill lines, journal entries (debit/credit), requisition items, expense claim lines, quotations.

## Rules
- Cells look like text until hovered or focused. Number and money columns are right-aligned. Computed columns (Amount = Qty × Rate) are read-only.
- "+ Add line" sits under the last row. The remove (bin) icon shows on hover, and the last remaining line can't be removed.
- Totals sit under the table on the right: Subtotal, Tax, Discount, then the bold Total.
- `readOnly` for the record's view mode. In a SidePanel, use size `lg`. Documents with more than 6 columns get a full create page instead.

## On phones
Each line becomes a small stacked form: the description spans the width, figures sit two by two with their labels, and the amount reads across the bottom. The remove button is always visible.
