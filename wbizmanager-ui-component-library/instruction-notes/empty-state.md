## When to use
In place of a table, list, chart or page with nothing to show, or that couldn't load. See **Sample Screens › Empty & error states** for each case on a real screen.

## Kinds
- **Nothing yet** (`kind="empty"`, the default): say what will appear here and offer the primary action ("New invoice"), plus a secondary one if there's another way to start ("Import invoices"). Keep the tabs so the page doesn't change shape later.
- **No results**: keep the search, filter chips and column headers so people see why. Grey search icon; tertiary "Clear search and filters".
- **Couldn't load** (`kind="error"`): rose icon. Say what didn't load, then Try again. For a whole list or page add "Contact support" and a `footnote` with a reference and time. Never blame the user.
- **All done** (`kind="done"`): green tick for queues that are cleared ("All caught up", "Everything is matched").
- **No access**: lock icon, the role that's needed, Request access and Go to Home, and who the admins are in the footnote.

## Rules
- Keep a failure as small as it can be: one dashboard card (`size="sm"`), then the list, and only then the whole page. The rest of the page keeps working.
- If data is still on screen but out of date (a bank connection expired, you're offline), use a danger or warning Callout above it with the fix as its button, not an error in place of the data.
- Title is short; the description is one sentence; at most two buttons.
