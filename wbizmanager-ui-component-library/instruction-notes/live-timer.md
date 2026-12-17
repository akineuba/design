## When to use
Time on the clock that ticks while it's running: the check-in card, an active task. Shows `HH:MM:SS` with tabular digits.

## Rules
- `running={false}` while on a break or after check-out; the digits turn grey and stop.
- Only one live timer per page. Don't add a second live clock (current time) next to it.
- `lg` for the main figure on a card, `md` in panels and rows.
- When the same clock also drives other figures (a ring, hours worked), keep the seconds in the screen and pass `controlled`, so everything ticks together.
