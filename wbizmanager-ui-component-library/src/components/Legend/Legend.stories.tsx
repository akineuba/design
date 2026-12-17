import type { Meta, StoryObj } from '@storybook/react';
import { Legend } from './Legend';

const meta = { title: 'Components/Charts/Legend', component: Legend, parameters: { layout: 'padded' }, args: { items: [{ label: 'Net pay', color: 'chart-1' }, { label: 'PAYE tax', color: 'chart-2' }, { label: 'Pension', color: 'chart-3' }] } } satisfies Meta<typeof Legend>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = {};
export const Stacked: Story = { args: { layout: 'stacked', items: [{ label: 'Money in', color: 'green', value: '₦42.7M' }, { label: 'Money out', color: 'rose', value: '₦37.6M' }] }, render: (a) => <div className="w-menu"><Legend {...a} /></div> };
