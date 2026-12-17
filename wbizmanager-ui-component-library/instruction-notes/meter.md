## When to use
A percentage at a glance, mostly **inside table rows** (and small cards): attendance per team, utilisation, on-time delivery, budget used, onboarding done, stock level.

## Gauge or bar
| Use | When |
|---|---|
| `gauge` | The rate itself is the point and the column has room: attendance, utilisation, scores. At most **one gauge column** per table. |
| `bar` | Progress towards a total or a limit: budget used, onboarding done, leave taken, stock level. Also narrow columns and lists. |

Both take the same props, so a column switches between them by changing `variant` only.

## Colour
- Blue when the value is fine, soft amber past the warning threshold, soft rose past the critical one. Defaults: amber below 85%, rose below 60%.
- `direction="down"` when lower is better (budget used, absence, overdue share); set `thresholds` to the business rule.
- `tone` fixes the colour for neutral progress with no good or bad (a goal at 64%).
- Don't add a StatusPill that repeats what the meter's colour already says.

## Rules
- Always give an `aria-label` that names the measure ("Operations attendance").
- Raw counts (headcount, hours) stay as numbers. Meters are only for percentages or value-of-total.
- For a single figure in a card, use a StatCard or ProgressBar instead of a lone gauge.
