# TopBar

Top bar from new features ([top-header](https://www.figma.com/design/TJAupALP2AYuN7NXNlY33g/w-Biz?node-id=7053-5510)), the current version.

## Anatomy
Compact: 52px (`topbar`), white, line-subtle bottom border, 24px side padding. Breadcrumb 13px (`fg-muted`; current page Semibold `primary`). Toolbar 12px apart, every control 28px: Tour (tertiary `Button`, size xs, compass icon), theme toggle on `surface-control`, bell (16px icon) with a red count badge, user (28px `avatar-neutral` grey initials avatar, Semibold 13 name, 11px role, 14px chevron). No app launcher.

## States
Notification badge hidden at 0 and capped at "99+"; theme toggle shows moon (light) or sun (dark). Each control renders only when its handler is passed.

## Usage
Keep breadcrumbs to three levels; only earlier levels are links.
