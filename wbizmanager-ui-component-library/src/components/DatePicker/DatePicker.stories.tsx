import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { DatePicker, DateRangePicker, type DateRange } from './DatePicker';
import { Card } from '../Card/Card';

const meta = { title: 'Components/Forms/DatePicker', component: DatePicker, parameters: { layout: 'padded' } } satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SingleDate: Story = { name: 'Date', render: () => { const [v, s] = useState<string | undefined>('2024-10-12'); return <div className="h-[400px] w-popover"><DatePicker label="Invoice date" required value={v} onChange={s} defaultOpen /></div>; } };
export const Range: Story = { name: 'Date range', render: () => { const [v, s] = useState<DateRange>({ from: '2024-10-01', to: '2024-10-31' }); return <div className="h-[420px] w-popover"><DateRangePicker label="Statement period" value={v} onChange={s} defaultOpen /></div>; } };
export const InACardHeader: Story = { name: 'Date range (sm, card header)', render: () => { const [v, s] = useState<DateRange>({ from: '2024-05-01', to: '2024-10-31' }); return <div className="h-[200px] max-w-paper"><Card title="Payroll cost" caption="₦, millions" actions={<DateRangePicker size="sm" value={v} onChange={s} />}><div className="h-chart-sm" /></Card></div>; } };
export const States: Story = { render: () => <div className="flex w-popover flex-col gap-3"><DatePicker label="Due date" placeholder="Select due date" hint="Net 30 from the invoice date" /><DatePicker label="Start date" error="Pick a date after the offer date" value="2024-09-01" /><DatePicker label="Posted on" value="2024-10-12" disabled /></div> };
