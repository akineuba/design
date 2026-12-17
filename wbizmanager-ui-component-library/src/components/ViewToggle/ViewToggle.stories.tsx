import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ViewToggle } from './ViewToggle';
import { CalendarDaysIcon, GridIcon, KanbanIcon, ListIcon } from '../../icons';

const meta = { title: 'Components/Actions/ViewToggle', component: ViewToggle, parameters: { layout: 'padded' }, args: { options: [], value: '', onChange: () => {}, 'aria-label': 'View' } } satisfies Meta<typeof ViewToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [v, s] = useState('list');
    return <ViewToggle aria-label="Projects view" value={v} onChange={s} options={[{ value: 'list', label: 'List view', icon: <ListIcon /> }, { value: 'board', label: 'Board view', icon: <KanbanIcon /> }, { value: 'calendar', label: 'Calendar view', icon: <CalendarDaysIcon /> }, { value: 'grid', label: 'Grid view', icon: <GridIcon /> }]} />;
  },
};
