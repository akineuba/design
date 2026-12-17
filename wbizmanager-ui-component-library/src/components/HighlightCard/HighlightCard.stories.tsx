import type { Meta, StoryObj } from '@storybook/react';
import { HighlightCard } from './HighlightCard';
import { Button } from '../Button/Button';

const meta = { title: 'Components/Data display/HighlightCard', component: HighlightCard, parameters: { layout: 'padded' }, args: { eyebrow: 'Next pay run · 28 Oct', value: '₦15.2M', caption: '248 employees · awaiting your approval' } } satisfies Meta<typeof HighlightCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-popover"><HighlightCard {...a} action={<Button variant="inverse" size="sm">Review pay run</Button>} /></div> };
