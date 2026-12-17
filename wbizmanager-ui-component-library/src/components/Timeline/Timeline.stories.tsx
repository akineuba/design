import type { Meta, StoryObj } from '@storybook/react';
import { ActivityTimeline, ProgressTimeline } from './Timeline';
import { TickCircleIcon, EditIcon, PlusIcon } from '../../icons';

const meta = { title: 'Components/Data display/Timeline', component: ActivityTimeline, parameters: { layout: 'padded' }, args: { events: [] } } satisfies Meta<typeof ActivityTimeline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Activity: Story = { render: () => <div className="w-popover"><ActivityTimeline events={[{ icon: <TickCircleIcon />, tone: 'green', title: 'September run paid', meta: '₦14.6M to 242 employees', time: '28 Sep' }, { icon: <EditIcon />, tone: 'amber', title: 'Salary updated', meta: 'By Ada Okafor', time: '2 Oct' }, { icon: <PlusIcon />, title: '6 employees added', time: '4 Oct' }]} /></div> };
export const Progress: Story = { name: 'Progress (approval flow)', render: () => <div className="w-popover"><ProgressTimeline steps={[{ title: 'Prepared', meta: 'Ada Okafor · 20 Oct', state: 'done' }, { title: 'Reviewed by HR', meta: 'Kunle Bello · 21 Oct', state: 'done' }, { title: 'Finance approval', meta: 'Waiting for you', state: 'current' }, { title: 'Paid', state: 'upcoming' }]} /></div> };
