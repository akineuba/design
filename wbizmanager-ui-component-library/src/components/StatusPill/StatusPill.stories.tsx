import type { Meta, StoryObj } from '@storybook/react';
import { StatusPill } from './StatusPill';

const meta = { title: 'Components/Data display/StatusPill', component: StatusPill, args: { kind: 'success', children: 'Paid' }, argTypes: { kind: { control: 'inline-radio', options: ['success', 'warning', 'danger', 'info', 'neutral', 'violet'] } } } satisfies Meta<typeof StatusPill>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const AllKinds: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <StatusPill kind="success">Paid</StatusPill><StatusPill kind="warning">Awaiting approval</StatusPill><StatusPill kind="danger">Overdue</StatusPill>
      <StatusPill kind="info">Sent</StatusPill><StatusPill kind="neutral">Draft</StatusPill><StatusPill kind="violet">On leave</StatusPill>
    </div>
  ),
};
