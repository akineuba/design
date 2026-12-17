import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { ChoiceTiles } from './ChoiceTiles';
import { BriefcaseIcon, BuildingIcon, HomeIcon } from '../../icons';

const meta = { title: 'Components/Forms/ChoiceTiles', component: ChoiceTiles, parameters: { layout: 'padded' } } satisfies Meta<typeof ChoiceTiles>;
export default meta;
type Story = StoryObj<typeof meta>;

const modes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'client', label: 'Client site', icon: <BriefcaseIcon /> },
];

export const WorkMode: Story = {
  name: 'Where are you working?',
  args: { options: modes, 'aria-label': 'Where are you working today' },
  render: (a) => {
    const [v, setV] = useState('office');
    return <ChoiceTiles {...a} value={v} onChange={setV} className="w-[420px]" />;
  },
};

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...WorkMode, name: 'On a phone (icon above label)', parameters: { viewport: { defaultViewport: 'phone' } } };
