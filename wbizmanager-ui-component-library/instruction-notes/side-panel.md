## When to use
View, create and edit **one record** without leaving the list. Slides in from the right, full height, over a dimmed page.

## Anatomy
- **Header:** optional back arrow, StatusPill, title, meta line, header actions (Edit, an ActionMenu), then close.
- **Body:** `PanelTiles` for 2–4 key figures, `Callout` for problems, then `PanelSection`s (Details, Approval, Documents) in view mode, or form fields / `Accordion` sections in edit mode.
- **Footer:** `footerStart` on the left (Save as draft, Delete in view mode, a total), then **Cancel / Reject (red)** and the primary action on the right.

## Sizes
| Size | Width | For |
|---|---|---|
| `sm` | 400px | Short flat forms of 6 fields or fewer: Tax, Department, Currency |
| `md` | 460px | Most records, view and edit: Customer, Employee, Pay run |
| `lg` | 600px | Two-column header fields, LineItems, records with tables: Bill, Journal, Requisition |

Documents with more than 6 line columns, or forms longer than about three screens, get a full create page instead.

## Patterns
- **View → edit:** one panel. View mode shows sections of DescriptionLists, an Edit button in the header, and Delete (red) at `footerStart`. Edit swaps in the form; Cancel goes back to view and Save returns to view with a Toast.
- **Create:** the title is "New customer". Long forms use `Accordion` sections with the first open. Save as draft (tertiary) goes at `footerStart`.
- **Stacked:** a panel opened from inside a panel (an approver, a line's details) replaces it and shows a back arrow (`onBack`). Never stack two panels side by side.
- **Unsaved changes:** closing with edits asks with a ConfirmDialog ("Discard your changes?").
- **After saving:** close or return to view, refresh the list, highlight the row (`activeKey`), and show a Toast.
- A quick-add Modal (a new account from a Select) may open above a panel.

## Motion
Slides in from the right over a fading backdrop (280ms, eases out); slides out quicker (160ms). A stacked panel (with `onBack`) swaps its content in place.
