import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Table, type Column } from './Table';
import { AvatarLabel } from '../Avatar/Avatar';
import { StatusPill } from '../StatusPill/StatusPill';
import { ActionMenu } from '../ActionMenu/ActionMenu';
import { EmptyState } from '../EmptyState/EmptyState';
import { EyeIcon, EditIcon, TrashIcon } from '../../icons';

type R = { id: string; name: string; dept: string; net: string; status: 'Paid' | 'Pending' };
const rows: R[] = [{ id: '1', name: 'Tobi Adeyemi', dept: 'Engineering', net: '₦612,000', status: 'Paid' }, { id: '2', name: 'Chioma Eze', dept: 'Finance', net: '₦498,500', status: 'Pending' }, { id: '3', name: 'Kunle Bello', dept: 'HR', net: '₦455,000', status: 'Paid' }];
const cols: Column<R>[] = [{ key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} /> }, { key: 'dept', header: 'Department' }, { key: 'net', header: 'Net pay', align: 'right' }, { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status === 'Paid' ? 'success' : 'warning'}>{r.status}</StatusPill> }];
const meta = { title: 'Components/Data display/Table', component: Table, parameters: { layout: 'padded' }, args: { columns: cols as Column<unknown>[], rows, rowKey: (r: unknown) => (r as R).id } } satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => { const [sel, setSel] = useState<string[]>(['2']); return <div className="overflow-hidden rounded-xl border border-line bg-surface"><Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} rowActions={() => <ActionMenu items={[{ label: 'View', icon: <EyeIcon /> }, { label: 'Edit', icon: <EditIcon /> }, { label: 'Delete', icon: <TrashIcon />, tone: 'danger' }]} />} /></div>; } };
export const Empty: Story = { render: () => <div className="overflow-hidden rounded-xl border border-line bg-surface"><Table columns={cols} rows={[]} rowKey={(r) => r.id} empty={<EmptyState title="No employees match" description="Try another department." />} /></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...Default, name: 'On a phone (stacked rows)', parameters: { viewport: { defaultViewport: 'phone' } } };
