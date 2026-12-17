import type { Meta, StoryObj } from '@storybook/react';
import { Input, Textarea } from './Input';

const meta = { title: 'Components/Forms/Input', component: Input, parameters: { layout: 'padded' }, args: { label: 'Amount', placeholder: '0.00', prefix: '₦' } } satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-popover"><Input {...a} /></div> };
export const States: Story = { render: () => <div className="flex w-popover flex-col gap-3"><Input label="Employee ID" required hint="Shown on payslips" defaultValue="EMP-0142" /><Input label="Email" error="Enter an email like name@company.com" defaultValue="tobi@" /><Input label="Bank" disabled defaultValue="GTBank" /><Input label="Days" suffix="days" defaultValue="3" /><Textarea label="Reason" placeholder="Add a note for the approver" /></div> };
