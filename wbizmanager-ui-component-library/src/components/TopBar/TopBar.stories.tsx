import type { Meta, StoryObj } from '@storybook/react';
import { TopBar } from './TopBar';
import { notificationsPanel, userMenu } from '../../sample-screens/shell';

const meta = { title: 'Components/Shell/TopBar', component: TopBar, parameters: { layout: 'fullscreen' }, args: { breadcrumb: [{ label: 'Sales' }, { label: 'Invoices' }], user: { name: 'Ada Okafor', role: 'Admin' }, hasUnread: true, notifications: notificationsPanel, userMenu } } satisfies Meta<typeof TopBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="h-screen bg-surface-page"><TopBar {...a} /></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...Default, name: 'On a phone', parameters: { viewport: { defaultViewport: 'phone' } } };
