import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { MoneyInput } from './MoneyInput';

const meta = { title: 'Components/Forms/MoneyInput', component: MoneyInput, parameters: { layout: 'padded' } } satisfies Meta<typeof MoneyInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Examples: Story = {
  render: () => {
    const [a, setA] = useState<number | undefined>(1250000);
    const [b, setB] = useState<number | undefined>(4800);
    const [cur, setCur] = useState('USD');
    return (
      <div className="flex w-popover flex-col gap-3">
        <MoneyInput label="Basic salary" required value={a} onChange={setA} hint="Monthly, before tax" />
        <MoneyInput label="Amount" value={b} onChange={setB} currency={cur} onCurrencyChange={setCur} hint="Foreign-currency bill" />
        <MoneyInput label="Opening balance" />
        <MoneyInput label="Payment" value={2000000} error="More than the ₦1,200,000 due" />
      </div>
    );
  },
};
