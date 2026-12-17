## When to use
Every time cards sit side by side. `Grid` stretches each card to the row height so bottoms line up.

## Presets
| cols | Use for |
|---|---|
| `4` | A row of StatCards (3 also allowed with `3`). |
| `2` | Two cards of equal weight (two lists, two charts). |
| `3` | Three small cards of equal weight. |
| `2-1` | A wide chart with a summary or highlight beside it. |
| `main-side` | Detail pages (1.6fr / 1fr): details left, balance or summary right. |

## Rules
- 12px gaps everywhere (built in). Page padding 20px × 24px (`Page`).
- When one column needs two cards, wrap them in `Stack` so the column still matches its neighbour's height.
- Don't mix card heights in a row by placing cards outside a Grid.
