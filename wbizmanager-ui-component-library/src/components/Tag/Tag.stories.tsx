import type { Meta, StoryObj } from '@storybook/react';
import { Tag } from './Tag';

const meta = { title: 'Components/Data display/Tag', component: Tag, args: { tone: 'violet', children: 'Overtime' }, argTypes: { tone: { control: 'inline-radio', options: ['brand', 'green', 'amber', 'rose', 'violet', 'sky', 'grey'] } } } satisfies Meta<typeof Tag>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const TimesheetTags: Story = { render: () => <div className="flex gap-2"><Tag tone="violet">OT 1h40</Tag><Tag tone="amber">Late</Tag><Tag tone="rose">Absent</Tag><Tag tone="sky">Leave</Tag><Tag>Recurring</Tag></div> };
