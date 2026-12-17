import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Select } from './Select';

const customers = ['Coral Health', 'Bluechip Foods', 'Zenith Logistics', 'Northwind Retail', 'Kora Studios', 'Lagos Tech Hub', 'Chioma Eze', 'Ade & Sons'].map((l) => ({ value: l, label: l }));
const meta = { title: 'Components/Forms/Select', component: Select, parameters: { layout: 'padded' }, args: { options: customers, label: 'Customer', placeholder: 'Select customer' } } satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Form: Story = { name: 'md: forms (searchable, Add new)', render: (a) => { const [v, s] = useState<string>(); return <div className="h-chart-lg w-popover"><Select {...a} value={v} onChange={s} required onAddNew={() => {}} addNewLabel="Add new customer" /></div>; } };
export const CardHeader: Story = { name: 'sm: card header period', render: () => { const [v, s] = useState('6m'); return <div className="flex h-chart w-popover justify-end"><Select size="sm" value={v} onChange={s} options={[{ value: '6m', label: 'Last 6 months' }, { value: '12m', label: 'Last 12 months' }, { value: 'ytd', label: 'Year to date' }]} /></div>; } };
export const Error: Story = { args: { error: 'Choose a customer to invoice' }, render: (a) => <div className="w-popover"><Select {...a} /></div> };
