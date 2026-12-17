## When to use
A short confirmation **after** an action ("Invoice INV-0418 sent", "Pay run approved"), **top centre of the page, 12px under the top bar**, so it sits where people are already looking after saving. Newest on top, at most three. Wrap the app in `ToastProvider` and call `useToast()`.

## Rules
- The title is past tense and names the record. Add one action at most: View or Undo.
- success, info and warning toasts leave after 5 seconds; danger stays until closed. At most 3 show at once.
- Don't toast what the screen already shows (a row that turns "Paid"). Problems the user must fix stay on the page as a Callout or field errors, not a toast.
