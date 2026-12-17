import type { Meta, StoryObj } from '@storybook/react';
import { SummaryStrip } from './SummaryStrip';
import { Tabs } from '../Tabs/Tabs';

const meta = { title: 'Components/Data display/SummaryStrip', component: SummaryStrip, parameters: { layout: 'padded' }, args: { segments: [{ label: 'Outstanding', value: '₦33.3M', context: '64 invoices' }, { label: 'Overdue', value: '₦6.7M', context: '9 invoices', tone: 'rose' }, { label: 'Due in 30 days', value: '₦18.2M', context: '41 invoices' }, { label: 'Paid last 30 days', value: '₦21.4M', context: '57 invoices' }] } } satisfies Meta<typeof SummaryStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const InTableCard: Story = { render: (a) => <div className="overflow-hidden rounded-xl border border-line bg-surface"><SummaryStrip {...a} /><Tabs value="all" items={[{ id: 'all', label: 'All' }, { id: 'overdue', label: 'Overdue' }]} /><p className="p-3.5 text-base text-fg-muted">Toolbar and table follow.</p></div> };
export const WithBreakdown: Story = { render: (a) => <div className="overflow-hidden rounded-xl border border-line bg-surface"><SummaryStrip {...a} breakdown={[{ label: 'Paid', value: 21.4, color: 'green' }, { label: 'Due', value: 18.2, color: 'chart-2' }, { label: 'Overdue', value: 6.7, color: 'rose' }]} /></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...WithBreakdown, name: 'On a phone (two by two)', parameters: { viewport: { defaultViewport: 'phone' } } };
