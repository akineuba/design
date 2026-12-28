## When to use
A short run of days, usually the next two weeks, showing who's away and what's on: leave, birthdays, work anniversaries, probation reviews, public holidays. Dashboards only. For one person's attendance over a week or month use `DayStrip`; to pick a date use `DatePicker`.

## Rules
- Put it in a full-width `Card`. Switch the range ("Next 2 weeks" / "The 2 weeks after") with a `Select size="sm"` in the card header, never tabs.
- Pair it with a detail column for the selected day (`ListItem`s of the people and events). Select today when the card opens.
- One icon per kind of event in a cell, however many people; the number under the icons is the total. Icons in the strip stay grey; colour only appears in the detail list.
- Show a `legend` whenever the cells use icons.
- Today has a blue date; the selected day has a blue outline. Weekends are grey cells. Public holidays get a sky "Holiday" tag.
- On narrow screens the strip scrolls sideways; don't shrink it below 14 × 48px.
