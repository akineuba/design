# wBiz UI component library: guidance for AI tools and developers

This folder is the component library for redesigning wBizManager pages and building new ones from FRDs.
Storybook 8, React 18, Tailwind 4, TypeScript.

## Before building a screen
1. Read `ui-rules/ui-rules.md` (page types, summary patterns, layout symmetry, colour, tabs, actions).
2. For screens from an FRD, follow `docs/building-from-frds.md`.
3. Start from the closest story in `src/sample-screens/` and read the Instruction Note (`instruction-notes/<component>.md`) of every component you use.

## Hard rules
- **Tokens only.** Colours, sizes, spacing, radius, type and shadows come from `tokens/tokens.json` through the Tailwind theme (`bg-surface`, `text-fg-muted`, `h-control`, `rounded-xl`, `gap-3`). Tailwind's default palette and scale are switched off; do not use raw hex values or pixel sizes. If a value is missing, add a token and run `npm run tokens`.
- **Library components first.** Don't rebuild a card, pill, table or chart inline. Icons come from `src/icons` only.
- **One page type per screen** and **one summary pattern**: StatCards (dashboards) *or* SummaryStrip (list pages) *or* a side summary Card (detail pages).
- **Cards only side by side inside `Grid`** (with `Stack` for two cards in one column), so rows line up.
- **Blue for action and selection only;** everything else uses the pastel tones. Status pills by meaning.
- **Cancel / Close / Discard / Reject are `destructive` (red).**
- **No tabs inside cards;** use a `Select size="sm"` in the card header.
- `cx()` joins class names without merging: don't pass a class that conflicts with a component's own.

## Commands
- `npm run storybook`: Storybook on port 6006
- `npm run build-storybook`: static Storybook in `storybook-static/`
- `npm run tokens`: regenerate `src/styles/tokens.css` and `theme.css` from `tokens/tokens.json`
- `npm run typecheck`
- `npm run build`: library bundle in `dist/`

## Layout of this folder
- `tokens/`: design tokens (light + dark) and the generator
- `src/components/<Name>/`: component, stories
- `src/new-components/<Name>/`: components newly created for an FRD (stories titled `New Components/<Name>`)
- `src/sample-screens/`: full pages built only from components
- `instruction-notes/`: per-component usage rules shown in Storybook
- `ui-rules/ui-rules.md`, `docs/building-from-frds.md`: page-level rules and the FRD guide
