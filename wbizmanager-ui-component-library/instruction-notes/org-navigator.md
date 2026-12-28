## When to use
To show who reports to whom with people's faces: "People by department" on the HR dashboard, a team page, an employee's "Reporting line" section. One person is in focus, with their manager above, teammates either side and their own reports below; clicking anyone moves the focus. For headcount alone use `ProgressBar`s; for a printable org chart, link to a full page.

## Rules
- Put it in a full-width `Card`. Filters ("No working supervisor", "On leave today"…) go in a `Select size="sm"` in the card header and are passed as `highlight`: matching people get a ring in the filter's tone, everyone else fades. Put the count next to each option.
- Open on the head of the largest department, or on the signed-in user on a team page.
- People with no working supervisor are always visible in an amber dashed group under their head of department. Pass `onAssign` so HR can fix it from there.
- The focused card is the only blue thing; tags on it use the pastel tones of what they mean.
- Use real photos (`src`) when there are any; initials otherwise.
- The reporting chain under the chart ("reports to … reports to …") stays; it is what makes the chart readable on a phone.
