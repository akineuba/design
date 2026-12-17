# wBiz UI component library

Tokens, React components and usage rules for redesigning wBizManager pages and creating new ones from FRDs.

```bash
npm ci
npm run storybook
```

- **UI rules:** `ui-rules/ui-rules.md`
- **Building from FRDs:** `docs/building-from-frds.md`
- **Per-component rules:** `instruction-notes/`
- **Tokens:** `tokens/tokens.json` → `npm run tokens`

Use it in an app:

```tsx
import '@wbiz/ui/styles.css';
import { AppShell, NavMenu, TopBar, Page, PageHeader, TableCard, Table } from '@wbiz/ui';
```
