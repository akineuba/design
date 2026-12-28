import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CalendarStrip, type CalendarMarker, type CalendarStripDay } from './CalendarStrip';
import { AwardIcon, GiftIcon, PlaneIcon } from '../../icons';

const leave: CalendarMarker = { kind: 'leave', icon: <PlaneIcon />, label: 'On leave' };
const birthday: CalendarMarker = { kind: 'birthday', icon: <GiftIcon />, label: 'Birthday' };
const anniversary: CalendarMarker = { kind: 'anniversary', icon: <AwardIcon />, label: 'Work anniversary' };
const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const days: CalendarStripDay[] = Array.from({ length: 14 }, (_, i) => {
  const day = ((27 + i) % 31) + 1;
  const weekday = names[i % 7];
  const m: CalendarMarker[] = i < 12 ? [leave] : [];
  if (i === 1 || i === 3) m.push(birthday);
  if (i === 7) m.push(anniversary);
  return { day, weekday, date: `${weekday} ${day} ${i < 4 ? 'December' : 'January'}`, today: i === 0, weekend: i % 7 > 4, holiday: i === 0 ? 'Boxing Day' : i === 4 ? 'New Year’s Day' : undefined, markers: m, count: m.length || undefined };
});

const meta = { title: 'Components/Charts/CalendarStrip', component: CalendarStrip, parameters: { layout: 'padded' }, args: { days } } satisfies Meta<typeof CalendarStrip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TwoWeeks: Story = {
  name: 'Two weeks (pick a day)',
  render: (a) => {
    const [sel, setSel] = useState(0);
    return <CalendarStrip {...a} selected={sel} onSelect={setSel} legend={[leave, birthday, anniversary]} />;
  },
};
export const NoLegend: Story = { name: 'Without a legend', args: { selected: 0 } };
