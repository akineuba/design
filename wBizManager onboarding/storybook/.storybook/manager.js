import { addons } from '@storybook/manager-api';
import { create } from '@storybook/theming/create';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'wBizManager onboarding',
    brandImage: './wbizmanager-logo.png',
    brandTarget: '_self',
    colorPrimary: '#0070ff',
    colorSecondary: '#0070ff',
    appBg: '#f3f3f3',
    fontBase: '"Inter", ui-sans-serif, system-ui, sans-serif',
  }),
  bottomPanelHeight: 0,
  sidebar: { showRoots: false },
});
