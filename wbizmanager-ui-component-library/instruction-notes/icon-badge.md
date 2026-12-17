## When to use
A tinted square (or circle) holding one icon: stat cards, list rows for non-people items (bills, remittances, bank accounts), document tiles, empty states.

## Tone
**Blue (`brand`, the default) almost everywhere on a page**: table rows, list rows, timelines, document tiles, detail headers, empty states. Categories (teams, departments, file types, modules) are not metrics, so they stay blue.

Use a colour only when the icon itself states the metric or status it sits next to, and nothing else in the row does: money in `green`, due or needs action `amber`, overdue or failed `rose`. If the row has a StatusPill, the icon stays blue.

**Summary cards (StatCard)** are the exception: their icon takes the colour of the metric (present today green, on leave sky, headcount violet).

## Rules
- `md` 26px in cards and lists; `lg` 32px in empty states and detail headers for non-people records.
- `round` only inside timelines and notifications.
