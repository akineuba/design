# wCRM Business Development app

An interactive, single-file prototype of the wCRM Business Development mobile app, rebuilt from the Figma file **wCRM updates → business dev app design**. The scope is cut down to the features below.

Open `index.html` in a browser. It's self-contained: logo, icons and script are inline, and only the Inter font loads from Google Fonts.

## What's included

| Area | What you can do |
|---|---|
| Splash and sign in | Animated splash, then sign in (any email and password work). "Keep me logged in" skips sign-in on the next visit. A sun/moon button switches between light and dark theme. |
| Home | KPIs that count up (total deals, contacts, won deals, pipeline value), a deal status donut, tasks due with quick-complete, and recent activity |
| Companies | Search, filter by industry and type, All / My companies / Unassigned tabs, create (2-step form), view, edit |
| Contacts | Search, filter by owner or company, create, view, edit, and link or re-link a contact to a company |
| Deals | List and Pipeline (board) views. Filter by pipeline, status (open, won, lost) and expected close date (overdue, this week, this month, next 30 days, this quarter or a custom range) |
| Create and edit deals | 2-step form: essentials, value and timing (profit % is calculated), then company, contacts, priority and internal note |
| Move and close deals | Stage tracker, Move stage sheet, one-tap Next on the board, Close as won (with a celebration) or lost (with a reason), Reopen |
| Tasks | Create with start and due dates and an assignee, change status, mark complete (with confirmation and undo), edit, delete |
| Notes | Call, Meeting or General notes with takeaways and next steps, linked to a company, contact and deal, with an optional follow-up task |
| Settings | Account details (name, email, phone, job title, department) that you can edit, app theme (Light, Dark or System, which follows the device), and Log out. Open it from your profile picture (top right of each tab), then Settings. |
| Activity history | Timeline grouped by day (All / Notes / Tasks / Updates), search, filter by company and period. Every create, move, close and link is logged automatically. |

## What was left out

Budget, Reports, admin settings (users, pipelines, stage templates, categories and other lists), birthdays, the Microsoft 365 connection, the email tab and task reassignment.

## Notes

- Data is sample data stored in the browser's `localStorage` under `wcrm-bd-v1`. To start over, clear that key (or the site data) in the browser.
- Dark mode uses the colours from the wCRM Component Library's dark theme tokens (canvas `#151521`, surfaces `#1E1E2E` and `#24243A`, borders `#2E2E45`, text `#F4F5FA` and `#A3A6BC`).
- The theme choice is stored under `wcrm-bd-theme`. Switching theme plays a circular reveal from the button you tapped.
- Amounts are in naira (₦).
- All animations switch off when the device's reduced-motion setting is on.
