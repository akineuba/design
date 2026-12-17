## When to use
Ask before an action that is **hard to undo or affects other people**: delete, void, reject, discard unsaved changes, approve a pay run, post a journal.

## Rules
- The title names the action and the record ("Void INV-0402?"). The description says what happens and whether it can be undone.
- `danger` (delete, void, reject, discard): the confirm button is red (destructive) and the cancel button is neutral (secondary) with a specific label ("Keep invoice"). `default` (approve, submit, post): the confirm button is blue and Cancel is red, like every other footer.
- The confirm label is a verb + noun ("Delete customer"), never "Yes" or "OK".
- Reject and Void ask for a reason in a Textarea inside the dialog. Approvals can show a short DescriptionList of what is being approved.
- Don't confirm everyday reversible actions (save, archive with undo). Use a Toast with Undo instead.
