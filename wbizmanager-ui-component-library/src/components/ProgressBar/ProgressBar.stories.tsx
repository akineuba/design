import type { Meta, StoryObj } from '@storybook/react';
import { ProgressBar } from './ProgressBar';

const meta = { title: 'Components/Data display/ProgressBar', component: ProgressBar, parameters: { layout: 'padded' }, args: { label: 'Annual leave', meta: '12 of 20 days left', value: 8, max: 20, tone: 'sky' }, argTypes: { tone: { control: 'inline-radio', options: ['brand', 'green', 'amber', 'rose', 'violet', 'sky', 'grey'] } } } satisfies Meta<typeof ProgressBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-popover"><ProgressBar {...a} /></div> };
export const Budget: Story = { render: () => <div className="flex w-popover flex-col gap-3"><ProgressBar label="Operations" meta="₦18.2M of ₦25M" value={18.2} max={25} /><ProgressBar label="Marketing" meta="₦7.9M of ₦8M" value={7.9} max={8} tone="amber" /><ProgressBar label="Travel" meta="₦3.4M of ₦3M" value={3} max={3} tone="rose" /></div> };
