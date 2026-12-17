## When to use
Plain text tabs: active = blue text + 2px blue underline, inactive = muted. No pills, no counts.

| Variant | Where | What it switches |
|---|---|---|
| `table` | Inside a `TableCard`, under the SummaryStrip, above the toolbar | Fixed subsets of the records: All / Draft / Sent / Paid |
| `page` (`PageTabs`) | Full width under a `DetailHeader` | Views of one record: Overview / Job & pay / Leave |

## Don't
- Put tabs in a card header or inside a card's body. Use a `Select size="sm"` there.
- Use tabs to move between different pages of a module; that's the NavMenu.
- Show counts in tabs; counts live in the SummaryStrip.
