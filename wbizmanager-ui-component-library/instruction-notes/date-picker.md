## When to use
- **DatePicker**: one date (invoice date, due date, start date, date of birth).
- **DateRangePicker**: a period (report ranges, statements, leave, filters). `md` in forms and filters. `sm` in card headers and toolbars, the same size as a Select sm.

## Rules
- Dates show as "12 Oct 2024". Ranges show as "1 – 31 Oct 2024". Values are ISO strings (`2024-10-12`).
- Weeks start on Monday. Today is blue; the selected date is solid blue; a range in between is light blue.
- Range presets: This month, Last month, This quarter, Last 6 months, This year. Pass your own for fiscal periods.
- Use `min`/`max` to block impossible dates (a due date before the invoice date) instead of an error after the fact.
- A card's period control is a DateRangePicker sm or a Select sm, never tabs.
