import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Switch } from './Switch';

const meta = { title: 'Components/Forms/Switch', component: Switch, args: { checked: true } } satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => { const [v, s] = useState(true); return <div className="w-side-panel"><Switch checked={v} onChange={s} label="Email payslips automatically" description="Employees get their payslip when a run is paid." /></div>; } };
