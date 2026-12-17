## When to use
Centred dialog for **quick-add** (a new customer from a Select) and **confirmations**. Records are created and edited in a `SidePanel`, not a modal.

## Rules
- 480px (`md`); 640px (`lg`) for short two-column forms.
- Footer right-aligned: Cancel (destructive) then the primary. When the primary is red (Void, Delete), the dismiss button is `secondary`.
- Confirmations name the action and the record ("Void INV-0402?") and say whether it can be undone.
- One layer at a time; a quick-add modal may sit above an open SidePanel. Escape, Cancel and the backdrop close it.

## Related
- Use **ConfirmDialog** for confirmations. It sets the icon, the tone and the button order for you.
- Use **Toast** to confirm that something happened, and **SidePanel** to create or edit a full record.

## Motion
The backdrop fades in and the dialog scales up from 97% (280ms); closing is quicker (160ms) and eases in.
