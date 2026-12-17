import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { PasswordInput } from './PasswordInput';

const meta = { title: 'Components/Forms/PasswordInput', component: PasswordInput, parameters: { layout: 'padded' } } satisfies Meta<typeof PasswordInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Examples: Story = { render: () => { const [v, s] = useState('Wbiz2024'); return <div className="flex w-popover flex-col gap-3"><PasswordInput label="Password" defaultValue="secret-pass" /><PasswordInput label="New password" showStrength value={v} onChange={(e) => s(e.target.value)} /></div>; } };
