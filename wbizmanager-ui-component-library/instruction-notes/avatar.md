## When to use
To show **a person or a company** next to their name: table rows, lists, assignees, detail headers, notifications.

## Rules
- Solid colour circle with white initials. The colour comes from the name, so the same person always looks the same; don't pick colours by hand.
- `neutral` (grey) is only for the signed-in user (top bar, UserMenu).
- Sizes: `sm` 24px in table rows, `md` 28px in lists and the top bar, `lg` 40px in panels and menus, `xl` 56px in a `DetailHeader`.
- Use `AvatarLabel` for avatar + name (+ meta) so spacing is always the same.

## Use instead
Things that aren't people (a remittance, a bank account, a document) use an `IconBadge`, not an Avatar.
