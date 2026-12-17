import { addons } from 'storybook/internal/manager-api';
import { create } from 'storybook/internal/theming';

// Puts the wBiz logo where the Storybook logo sits at the top of the sidebar.
addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'wBiz UI component library',
    brandImage: './brand/wbizmanager-logo.png',
    brandUrl: './',
    brandTarget: '_self',
    fontBase: '"Inter", system-ui, sans-serif',
  }),
});
