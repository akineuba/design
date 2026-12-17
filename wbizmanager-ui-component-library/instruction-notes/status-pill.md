## When to use
The **state of a record** in its lifecycle: Draft, Sent, Paid, Overdue, Approved, Present, On leave.

## Choose the kind by meaning, never by colour
| Kind | Meaning | Examples |
|---|---|---|
| `success` (green) | Done, good | Paid, Approved, Active, Present, Reconciled |
| `warning` (amber) | Waiting on someone | Pending, Awaiting approval, Due soon, Partly paid, Late, Submitted |
| `danger` (rose) | Failed or late | Overdue, Rejected, Failed, Absent, Queried |
| `info` (blue) | In motion | Sent, In progress, In review, Scheduled |
| `neutral` (grey) | Not started or inactive | Draft, Inactive, Archived, Not started |
| `violet` | A special state | On leave, In probation |

## Rules
- The same status uses the same pill everywhere (table, panel, detail header).
- One pill per record. A table's status column and the record's header must match.
- Labels are 1–2 words, sentence case.

## Use instead
For a category or annotation that isn't a state (department, "Overtime", "Recurring") use `Tag`.
