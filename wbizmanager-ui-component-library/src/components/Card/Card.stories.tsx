import type { Meta, StoryObj } from '@storybook/react';
import { Card, CardLink } from './Card';
import { Select } from '../Select/Select';
import { DescriptionList } from '../DescriptionList/DescriptionList';

const meta = { title: 'Components/Layout/Card', component: Card, parameters: { layout: 'padded' }, args: { title: 'Payroll cost', caption: 'Last 6 months' } } satisfies Meta<typeof Card>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-side-panel"><Card {...a} actions={<Select size="sm" value="6m" options={[{ value: '6m', label: 'Last 6 months' }]} />}><p className="text-base text-fg-muted">Card body.</p></Card></div> };
export const WithLink: Story = { render: () => <div className="w-side-panel"><Card title="Details" actions={<CardLink>Edit</CardLink>}><DescriptionList items={[{ label: 'Email', value: 'tobi@wragby.com' }, { label: 'Phone', value: '+234 803 555 0142' }]} /></Card></div> };
export const WithFooter: Story = { render: () => <div className="w-side-panel"><Card title="Upcoming" footer={<CardLink>View all 12</CardLink>}><p className="text-base text-fg-muted">List rows here.</p></Card></div> };
