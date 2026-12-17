import type { Meta, StoryObj } from '@storybook/react';
import { DayStrip, type Day } from './DayStrip';

const days: Day[] = Array.from({ length: 23 }, (_, i) => ({ label: String(i + 1), status: ([5, 6, 12, 13, 19, 20].includes(i) ? 'off' : i === 8 ? 'late' : i === 15 ? 'absent' : i === 16 ? 'leave' : i > 21 ? 'upcoming' : 'present') as Day['status'] }));
const meta = { title: 'Components/Charts/DayStrip', component: DayStrip, parameters: { layout: 'padded' }, args: { days } } satisfies Meta<typeof DayStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Month: Story = {};
