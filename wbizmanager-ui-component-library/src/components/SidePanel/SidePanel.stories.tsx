import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { SidePanel, PanelSection, PanelTiles } from './SidePanel';
import { Button } from '../Button/Button';
import { StatusPill } from '../StatusPill/StatusPill';
import { DescriptionList } from '../DescriptionList/DescriptionList';
import { ProgressTimeline } from '../Timeline/Timeline';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { TickCircleIcon } from '../../icons';

const meta = { title: 'Components/Overlays/SidePanel', component: SidePanel, parameters: { layout: 'fullscreen' }, args: { open: true, onClose: () => {}, title: 'October 2024', children: null } } satisfies Meta<typeof SidePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const ViewRecord: Story = { render: () => { const [o, s] = useState(true); return <div className="h-screen p-6"><Button onClick={() => s(true)}>Open panel</Button><SidePanel open={o} onClose={() => s(false)} status={<StatusPill kind="warning">Awaiting approval</StatusPill>} title="October 2024" meta="PR-2024-10 · Pays 28 Oct" footer={<><Button variant="destructive">Reject</Button><Button leadingIcon={<TickCircleIcon />}>Approve</Button></>}><PanelTiles items={[{ label: 'Gross', value: '₦19.9M' }, { label: 'Deductions', value: '₦4.7M' }, { label: 'Net', value: '₦15.2M' }]} /><PanelSection title="Details"><DescriptionList items={[{ label: 'Employees', value: '248' }, { label: 'Bank', value: 'GTBank ••4821' }]} /></PanelSection><PanelSection title="Approval"><ProgressTimeline steps={[{ title: 'Prepared', meta: 'Ada Okafor', state: 'done' }, { title: 'Finance approval', meta: 'Waiting for you', state: 'current' }, { title: 'Paid', state: 'upcoming' }]} /></PanelSection></SidePanel></div>; } };
export const Form: Story = { name: 'Create / edit form', render: () => { const [o, s] = useState(true); return <div className="h-screen p-6"><Button onClick={() => s(true)}>Open panel</Button><SidePanel open={o} onClose={() => s(false)} title="New expense" footer={<><Button variant="destructive" onClick={() => s(false)}>Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save expense</Button></>}><Input label="Description" required /><div className="grid grid-cols-2 gap-3"><Input label="Amount" prefix="₦" required /><Input label="Date" type="date" /></div><Select label="Account" options={[{ value: '6100', label: 'Travel', meta: '6100' }, { value: '6200', label: 'Software', meta: '6200' }]} onAddNew={() => {}} addNewLabel="Add new account" /></SidePanel></div>; } };
