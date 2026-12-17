import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PhoneInput } from './PhoneInput';

const meta = { title: 'Components/Forms/PhoneInput', component: PhoneInput, parameters: { layout: 'padded' } } satisfies Meta<typeof PhoneInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => { const [v, s] = useState('803 555 0142'); const [c, sc] = useState('NG'); return <div className="h-[320px] w-popover"><PhoneInput label="Phone number" value={v} onChange={s} country={c} onCountryChange={sc} /></div>; } };
