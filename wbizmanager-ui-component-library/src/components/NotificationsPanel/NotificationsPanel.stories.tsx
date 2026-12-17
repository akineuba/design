import type { Meta, StoryObj } from '@storybook/react';
import { NotificationsPanel } from './NotificationsPanel';
import { notificationsPanel } from '../../sample-screens/shell';

const meta = { title: 'Components/Shell/NotificationsPanel', component: NotificationsPanel, args: { items: [] } } satisfies Meta<typeof NotificationsPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => notificationsPanel };
export const Empty: Story = {};
