import React from 'react';
import { addons, types, useStorybookApi, useStorybookState } from '@storybook/manager-api';
import { IconButton, Separator } from '@storybook/components';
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

// The two scenarios, also in the top toolbar: each opens its first scene.
const FLOWS = [
  { id: 'accounting-setup', label: 'Accounting setup', first: 'accounting-setup--first-visit' },
  { id: 'vat-setup', label: 'VAT setup', first: 'vat-setup--step-3' },
];

function ScenarioTool() {
  const api = useStorybookApi();
  const { storyId } = useStorybookState();
  const h = React.createElement;
  return h(React.Fragment, null,
    h(Separator, null),
    h('span', { style: { fontSize: 12, color: '#667085', padding: '0 6px 0 4px', alignSelf: 'center' } }, 'Scenario'),
    ...FLOWS.map((f) => h(IconButton, {
      key: f.id,
      active: !!storyId && storyId.startsWith(f.id + '--'),
      title: 'Open ' + f.label,
      onClick: () => api.selectStory(f.first),
    }, f.label)));
}

addons.register('wbiz/scenario', () => {
  addons.add('wbiz/scenario/tool', {
    type: types.TOOL,
    title: 'Scenario',
    match: ({ viewMode }) => viewMode === 'story',
    render: ScenarioTool,
  });
});
