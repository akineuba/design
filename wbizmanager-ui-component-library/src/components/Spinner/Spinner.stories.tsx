import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from './Spinner';

const meta = { title: 'Components/Feedback/Spinner', component: Spinner, args: { size: 'md' } } satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <span className="text-brand"><Spinner {...a} /></span> };
