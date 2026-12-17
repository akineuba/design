import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { NumberInput } from './NumberInput';

const meta = { title: 'Components/Forms/NumberInput', component: NumberInput, parameters: { layout: 'padded' } } satisfies Meta<typeof NumberInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Examples: Story = {
  render: () => {
    const [qty, setQty] = useState<number | undefined>(4);
    const [days, setDays] = useState<number | undefined>(3);
    const [rate, setRate] = useState<number | undefined>(7.5);
    return (
      <div className="flex w-popover flex-col gap-3">
        <NumberInput label="Quantity" stepper min={1} value={qty} onChange={setQty} />
        <NumberInput label="Leave days" unit="days" min={0.5} step={0.5} value={days} onChange={setDays} hint="Half days allowed" />
        <NumberInput label="VAT rate" unit="%" value={rate} onChange={setRate} />
        <NumberInput label="Hours" unit="hrs" error="Enter no more than 24 hours" value={26} />
      </div>
    );
  },
};
