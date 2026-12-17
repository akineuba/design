import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MultiSelect } from './MultiSelect';

const meta = { title: 'Components/Forms/MultiSelect', component: MultiSelect, parameters: { layout: 'padded' }, args: { options: [], value: [], onChange: () => {} } } satisfies Meta<typeof MultiSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

const people = ['Ada Okafor', 'Tobi Adeyemi', 'Chioma Eze', 'Kunle Bakare', 'Ngozi Okeke', 'Emeka Obi', 'Fatima Bello'].map((n, i) => ({ value: String(i), label: n, meta: ['Finance', 'HR', 'Sales', 'Ops', 'Finance', 'IT', 'HR'][i] }));
export const Approvers: Story = { render: () => { const [v, s] = useState(['0', '4']); return <div className="h-[360px] w-side-panel-sm"><MultiSelect label="Approvers" required options={people} value={v} onChange={s} hint="Each approver signs off in order" /></div>; } };
export const ManyPicked: Story = { name: 'More than 3 picked', render: () => { const [v, s] = useState(['0', '1', '2', '3', '5']); return <div className="w-side-panel-sm"><MultiSelect label="Employees" options={people} value={v} onChange={s} /></div>; } };
