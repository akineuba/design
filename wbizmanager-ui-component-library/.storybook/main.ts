import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-essentials', '@storybook/addon-a11y', '@storybook/addon-designs'],
  framework: { name: '@storybook/react-vite', options: {} },
  docs: { defaultName: 'Docs' },
  // Serves the logo for the sidebar brand (manager.ts).
  staticDirs: [{ from: '../src/assets', to: '/brand' }],
  core: { disableTelemetry: true },
};

export default config;
