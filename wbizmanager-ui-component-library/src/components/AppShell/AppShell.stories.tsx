import type { Meta, StoryObj } from '@storybook/react';
import { AppShell } from './AppShell';
import { Screen } from '../../sample-screens/shell';
import { Page } from '../Grid/Grid';
import { PageHeader } from '../PageHeader/PageHeader';

const meta = { title: 'Components/Shell/AppShell', component: AppShell, parameters: { layout: 'fullscreen' }, args: { nav: null, topBar: null, children: null } } satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Screen page="sales/invoices" crumbs={[{ label: 'Sales' }, { label: 'Invoices' }]}><Page entrance="sales/invoices"><PageHeader title="Invoices" description="Page content goes in a Page." /></Page></Screen> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...Default, name: 'On a phone (menu drawer)', parameters: { viewport: { defaultViewport: 'phone' } } };
