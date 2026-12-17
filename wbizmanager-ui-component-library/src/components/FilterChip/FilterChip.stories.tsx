import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FilterChip } from './FilterChip';

const meta = { title: 'Components/Forms/FilterChip', component: FilterChip, args: { label: 'Status' } } satisfies Meta<typeof FilterChip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Applied: Story = { args: { value: 'Paid' } };
export const Toggle: Story = { render: () => { const [v, s] = useState<string | undefined>('This quarter'); return <div className="flex gap-2"><FilterChip label="Customer" /><FilterChip label="Date" value={v} onClick={() => s('This quarter')} onClear={() => s(undefined)} /></div>; } };
