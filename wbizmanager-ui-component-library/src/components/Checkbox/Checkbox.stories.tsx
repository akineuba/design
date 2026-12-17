import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './Checkbox';

const meta = { title: 'Components/Forms/Checkbox', component: Checkbox, args: { label: 'Send a copy to the customer' } } satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const States: Story = { render: () => <div className="flex flex-col gap-2"><Checkbox label="Unchecked" /><Checkbox label="Checked" defaultChecked /><Checkbox label="Some selected" indeterminate /><Checkbox label="Disabled" disabled /></div> };
