import type { Meta, StoryObj } from '@storybook/react';
import { TimeChange } from './TimeChange';

const meta = { title: 'Components/Data display/TimeChange', component: TimeChange, parameters: { layout: 'padded' }, args: { from: ['10:33', '00:59'], to: ['10:33', '17:30'] } } satisfies Meta<typeof TimeChange>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <TimeChange from={null} to={['08:05', '17:06']} />
      <TimeChange from={['10:33', '00:59']} to={['10:33', '17:30']} />
      <TimeChange from={['09:12', '17:00']} to={['08:45', '17:00']} />
    </div>
  ),
};
