import type { Meta, StoryObj } from '@storybook/react';
import { DescriptionList } from './DescriptionList';
import { Card } from '../Card/Card';

const items = [{ label: 'Email', value: 'tobi.adeyemi@wragby.com' }, { label: 'Phone', value: '+234 803 555 0142' }, { label: 'Date of birth', value: '14 May 1992' }, { label: 'Address', value: 'Yaba, Lagos' }, { label: 'Department', value: 'Engineering' }, { label: 'Employment', value: 'Full time' }, { label: 'Location', value: 'Lagos HQ' }, { label: 'Manager', value: 'Ada Okafor' }];
const meta = { title: 'Components/Data display/DescriptionList', component: DescriptionList, parameters: { layout: 'padded' }, args: { items: items.slice(0, 4) } } satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OneColumn: Story = { render: (a) => <div className="w-side-panel"><Card title="Details"><DescriptionList {...a} /></Card></div> };
export const TwoColumns: Story = { name: 'Two columns (merged card)', render: () => <Card title="Details"><DescriptionList columns={2} items={items} /></Card> };
