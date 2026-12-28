## When to use
Buttons start an action: save, create, approve, download, open a panel. If it only goes to another page, use a link.

## Choosing a variant
| Variant | Use it for |
|---|---|
| `primary` | The one main action of an area: page header, panel footer, modal footer, bulk bar. **One per area.** |
| `secondary` | Supporting actions beside a primary: Download, Import, Columns, Print, a confirmation's safe choice. |
| `tertiary` | Low-emphasis actions inside content: Tour, Reset, Clear filters, Review inside a Callout. |
| `destructive` | **Cancel, Close, Discard, Reject** in footers, and Delete / Void / Remove. Red label and border. |
| `inverse` | The white button on a `HighlightCard`. Nowhere else. |

## Sizes
- `md` 32px: page headers, forms, panel and modal footers.
- `sm` 28px: card headers, table toolbars, bulk bars, list rows.

## Placement
- Footers are right-aligned: **Cancel (destructive) then the primary action**.
- If the main action is itself red (Void invoice, Delete employee), the dismiss button is `secondary` ("Keep invoice"), so only one button is red.
- Page actions sit in the `PageHeader` on the right, primary last. Max three.
- Toolbar actions (Columns, Download) are `sm secondary`; creating a record (New invoice) belongs in the PageHeader, not the toolbar.

## Content
Verb first, sentence case, 1–3 words: "New invoice", "Approve pay run", "Download". Icons go before the label. Icon-only buttons need `aria-label`.

## Don't
Put two primary buttons side by side. Use blue outline buttons for Cancel.
