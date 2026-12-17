## When to use
A small panel anchored to a button for **settings and pickers**: report options, quick settings. It is the base of FilterPopover, ColumnCustomizer and the date pickers. For a list of actions use ActionMenu; for a form that creates a record use a SidePanel.

## Rules
- 280px (`popover`) by default; `menu` 200px for short lists, `wide` 360px for two-column content. Aligns to the trigger's start edge, or its end edge when the trigger sits at the right of a toolbar.
- Title, content, then footer. The footer has Cancel (destructive, red) and Apply (primary) on the right, with an optional text action ("Clear all") or a count on the left.
- Changes made inside it are a draft until Apply. Outside click and Escape close it without applying.
- One popover open at a time. Never open a popover from inside another popover.

## On phones
Opens as a bottom sheet over a dim backdrop, full width, with a grab handle. Tapping the backdrop closes it. This covers FilterPopover, ColumnCustomizer and DatePicker too.
