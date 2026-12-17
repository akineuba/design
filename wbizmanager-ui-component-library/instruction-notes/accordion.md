## When to use
Collapsible sections for **long forms**: a customer, a vendor or an employee in a SidePanel (`section`), and long settings pages (`card`).

## Rules
- `section` (default): inside SidePanels. Sections are divided by a line with no boxes. The first section is open; open others only if they hold required fields.
- `card`: on pages. Each section is a white card with a 1px border and a description line. Use it for settings groups.
- Titles are nouns: "Primary contact", "Billing address". Mark optional sections with "Optional" in `aside`, and a section with errors with `error`, so it can be found while collapsed.
- Flat forms of 6 fields or fewer don't need sections. Don't nest accordions.

## Motion
Sections open and close by animating their height (280ms); the chevron turns with them. Closed sections can't be tabbed into.
