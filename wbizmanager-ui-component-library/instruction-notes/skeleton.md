## When to use
While a card, chart or table is waiting for data. Skeletons show the shape of what's coming so nothing jumps when it arrives. Use them instead of spinners in cards and tables (spinners are only for busy buttons).

## Pieces
- `Skeleton`: one line, block or circle, with a soft shimmer.
- `SkeletonText`: a few lines; the last is shorter.
- `SkeletonStatCard`: stands in for a StatCard (same size).
- `SkeletonCard`: stands in for a Card. Pass the real `title` when you know it; the body is `lines`, `list` or `chart`.
- `Table loading`: keeps the real headers, toolbar and footer and shows placeholder rows (`loading={5}`).
- `Loadable`: shows the skeleton while `loading`, then the content fades in.

## Rules
- Match the real layout: same card, same grid cell, same number of rows you expect (about a page).
- Keep everything that is already known (titles, headers, tabs, filters) real; only the data is a placeholder.
- No text like "Loading…" next to a skeleton. Screen readers get `aria-busy` / `role="status"`.
- The shimmer is the only looping animation in the system; with reduced motion it stays still.
