/** Storybook for the wBizManager onboarding flows (same Storybook version as the component library). */
export default {
  framework: { name: '@storybook/html-vite', options: {} },
  stories: ['../src/**/*.mdx', '../src/**/*.stories.js'],
  addons: [{
    name: '@storybook/addon-essentials',
    options: { actions: false, backgrounds: false, controls: false, measure: false, outline: false, viewport: false },
  }],
  staticDirs: ['../static'],
  core: { disableTelemetry: true },
  docs: { autodocs: false },
};
