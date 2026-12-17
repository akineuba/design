import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Tabs, PageTabs } from './Tabs';

const meta = { title: 'Components/Layout/Tabs', component: Tabs, parameters: { layout: 'padded' }, args: { value: 'all', items: [] } } satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const InTableCard: Story = { name: 'table (inside a TableCard)', render: () => { const [v, s] = useState('all'); return <div className="rounded-xl border border-line bg-surface"><Tabs value={v} onChange={s} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'paid', label: 'Paid' }]} /><p className="p-3.5 text-base text-fg-muted">Toolbar and table follow.</p></div>; } };
export const Page: Story = { name: 'page (under a DetailHeader)', render: () => { const [v, s] = useState('overview'); return <PageTabs value={v} onChange={s} items={['Overview', 'Job & pay', 'Leave', 'Documents'].map((l) => ({ id: l.toLowerCase(), label: l }))} />; } };
