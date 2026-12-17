## Anatomy
Logo (30px) with a collapse button beside it → "Find in menu" with `/` → module rail (icon + label; Home first, then a divider; Settings and Help pinned to the bottom) and a white section panel (back link, section title, pages; › marks pages with sub-pages).

## Rules
- Active module: blue icon and label on light blue. **Active page: grey** (not blue).
- 232px wide; collapsed 72px (logo mark, expand button, search icon, modules).
- One menu for the whole platform, three levels deep at most (module › page › sub-page). New screens join an existing module.
- Labels are short; avoid labels that need truncating.

## The full menu
The whole platform menu lives in `src/navigation/menu.tsx` (`appMenu`, `appFooterMenu`). It holds every module, page and sub-page: Approvals, Accounting (Fixed Assets ›), Sales, Purchases (Procurement ›), Reports, Inventory, Projects, Commercial, Human Resources (Recruitment, Payroll, Loan, Expense, Training and Learning Management ›), and Settings (Approval Settings, Posting Settings, HR Settings ›) and Help pinned at the bottom. New pages are added there, never hard-coded in a screen.

Use `AppNavMenu` in screens. Give it the menu and the current page id (`"human-resources/payroll-management/payroll-runs"`). It opens the right module and parent and handles the rest:
- **Module click:** shows the module's pages. Modules without pages (Home) navigate straight away.
- **Page with ›:** opens its sub-pages in the same panel, titled with the page name and with a back link to the level above.
- **Find in menu (`/`):** a search box that matches page names and their parents ("payroll" finds every Payroll Management page). Arrow keys and Enter pick a result. In the collapsed menu it expands the menu first.
- **Collapsed:** clicking a module opens its pages as a flyout beside the rail. Picking a page closes it.

Use `NavMenu` directly only for a custom menu (a portal with three pages).

## Motion
Opening a page with sub-pages slides them in from the right; the back link slides the level above in from the left; picking another module fades its pages in. The active module icon grows slightly. `AppNavMenu` sets this for you (`sectionMotion` on `NavMenu`).

## On phones
Shown as a drawer from the left (AppShell handles it). The collapse button is hidden there.

## Motion
Collapse and expand ease the width in and out over 280ms (`ease-in-out`); the edge reveals or tucks away the section panel, which fades in on expand, and the logo cross-fades between the full logo and the mark. On phones the drawer slides in from the left and slides back out faster when closed.

## Home and stars
Home holds the person's own pages (Dashboard, My Attendance, My Timesheets, My Leave, My Payslips, My Requests). Under them it lists **Starred** pages and **Recent** pages (the last four opened, without starred or Home pages), each with where it lives ("Sales › Invoices").
Every page in the section panel (not a page with sub-pages) has a star: it shows on hover, stays amber once starred, and pops in when added. On phones the stars are always visible. Pass `defaultStarred` (or `starred` + `onStarredChange`) to AppNavMenu.
