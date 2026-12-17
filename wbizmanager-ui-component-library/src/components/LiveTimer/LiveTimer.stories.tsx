import type { Meta, StoryObj } from '@storybook/react';
import { LiveTimer } from './LiveTimer';

const meta = { title: 'Components/Data display/LiveTimer', component: LiveTimer, parameters: { layout: 'padded' }, args: { seconds: 22980 } } satisfies Meta<typeof LiveTimer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Running: Story = {};
export const Paused: Story = { name: 'Paused (on a break)', args: { running: false } };
export const Medium: Story = { args: { size: 'md' } };
