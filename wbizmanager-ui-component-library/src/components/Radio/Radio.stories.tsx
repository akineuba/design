import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { RadioGroup } from './Radio';

const meta = { title: 'Components/Forms/RadioGroup', component: RadioGroup, args: { options: [] } } satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => { const [v, s] = useState('monthly'); return <RadioGroup label="Pay frequency" value={v} onChange={s} options={[{ value: 'monthly', label: 'Monthly', description: 'Paid on the last working day' }, { value: 'biweekly', label: 'Every two weeks' }, { value: 'weekly', label: 'Weekly' }]} />; } };
