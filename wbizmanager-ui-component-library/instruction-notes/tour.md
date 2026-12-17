## When to use
A guided **"How it works"** walkthrough of one page. Each step lightly dims the page and rings one part of it in blue (a soft pulse) and shows a short note with an arrow right under it. Use it on pages people do every day but need explaining once (check-in, reconciliation, a first pay run). For one-line hints use Tooltip; for setup that spans pages use the onboarding checklist.

## Rules
- Started from a secondary **How it works** button (help icon) in the PageHeader actions, never auto-started more than once.
- 3 to 6 steps, in the order people do things on the page. Tag each part with `data-tour="name"`; for parts you can't tag (a tab) pass a `selector`.
- Title says what the part is ("Take a quick selfie"); the body says what to do and what happens next, in one or two sentences.
- Steps whose part isn't on screen right now are skipped, so one tour fits every state of the page. Switch to the right tab before opening it.
- Footer: "Step 2 of 5" in blue on the left, Back (secondary) and Next (primary) on the right; the last step says **Got it**. The X and Escape end it early.
- The page can't be used while the tour is open. The dim, the ring and the note come in together; the ring then pulses gently. "Step 2 of 5" is blue.

## On phones
Same behaviour. The note is the screen width minus 12px each side and flips above the part when there's no room below.
