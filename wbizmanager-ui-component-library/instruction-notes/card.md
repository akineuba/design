## When to use
The container for one topic on a page: a chart, a list, details, a summary. Tables use `TableCard`, not Card.

## Anatomy
White, 1px border, 12px radius, ~14px padding. Header: **title** (13.5px semibold), optional **caption** (period or unit), optional **actions** on the right.

## Header actions: at most one
- A `Select size="sm"` for the period ("Last 6 months").
- A `CardLink` ("View all", "Edit").
- A small button.
**Never tabs in a card header.** Switching a card between views uses a Select.

## Layout rules
- Cards are only placed with `Grid` (and `Stack` inside a column). Cards in one row share a height; column edges line up; no ragged bottoms.
- Merge small related cards instead of stacking several short ones (e.g. one Details card with a two-column `DescriptionList`).
- Keep visuals compact so the row height is set by real content, not padding.
