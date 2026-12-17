import type { Meta, StoryObj } from '@storybook/react';
import { BreakdownBar } from './BreakdownBar';

const meta = { title: 'Components/Charts/BreakdownBar', component: BreakdownBar, parameters: { layout: 'padded' }, args: { segments: [{ label: 'Paid', value: 21.4, color: 'green' }, { label: 'Due', value: 18.2, color: 'chart-2' }, { label: 'Overdue', value: 6.7, color: 'rose' }] } } satisfies Meta<typeof BreakdownBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Inline: Story = { render: (a) => <div className="w-side-panel"><BreakdownBar {...a} /></div> };
export const Stacked: Story = { render: () => <div className="w-popover"><BreakdownBar legend="stacked" segments={[{ label: 'Engineering', value: 6.1, color: 'chart-1', display: '₦6.1M' }, { label: 'Sales', value: 3.4, color: 'chart-2', display: '₦3.4M' }, { label: 'Operations', value: 2.9, color: 'chart-3', display: '₦2.9M' }, { label: 'Finance & HR', value: 2.8, color: 'chart-4', display: '₦2.8M' }]} /></div> };
