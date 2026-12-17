## When to use
Counts, quantities, days, hours, rates and percentages. **Money uses MoneyInput.**

## Rules
- Figures are right-aligned with tabular numbers. Put the unit after the value ("days", "%", "hrs"), never in the label.
- `stepper` (− / +) only for small whole counts like quantity and headcount. Rates and percentages are typed.
- Arrow up and down change the value by `step`. Values are clamped to `min`/`max` when the field loses focus.
