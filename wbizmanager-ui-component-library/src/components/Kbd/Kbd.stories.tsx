import type { Meta, StoryObj } from '@storybook/react';
import { Kbd } from './Kbd';

const meta = { title: 'Components/Data display/Kbd', component: Kbd, args: { children: '⌘K' } } satisfies Meta<typeof Kbd>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
