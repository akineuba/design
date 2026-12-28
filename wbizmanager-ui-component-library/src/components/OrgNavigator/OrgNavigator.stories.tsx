import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { OrgNavigator, type OrgPerson } from './OrgNavigator';
import { Card } from '../Card/Card';
import { Select } from '../Select/Select';

const people: OrgPerson[] = [
  { id: 'h', name: 'Amaka Nnaji', title: 'Head of Product', group: 'Product' },
  { id: 'l', name: 'Seyi Ola', title: 'Group product manager', group: 'Product', managerId: 'h' },
  { id: 'a', name: 'Bisi Balogun', title: 'Product manager', group: 'Product', managerId: 'l', tags: [{ label: 'Joined since 29 Sep', tone: 'green' }] },
  { id: 'b', name: 'Kemi Adebayo', title: 'Product manager', group: 'Product', managerId: 'l' },
  { id: 'c', name: 'Uche Lawal', title: 'Product designer', group: 'Product', managerId: 'l', tags: [{ label: 'On leave today', tone: 'sky' }] },
  { id: 'd', name: 'Ijeoma Kalu', title: 'Product analyst', group: 'Product', noSupervisor: true },
  { id: 'e', name: 'Musa Danjuma', title: 'Data lead', group: 'Data' },
  { id: 'f', name: 'Temi Yusuf', title: 'Data analyst', group: 'Data', managerId: 'e' },
  { id: 'g', name: 'Kunle Bello', title: 'HR business partner', group: 'HR', noSupervisor: true },
];

const meta = { title: 'Components/Charts/OrgNavigator', component: OrgNavigator, parameters: { layout: 'padded' }, args: { people } } satisfies Meta<typeof OrgNavigator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { top: { name: 'Olu Bankole', title: 'CEO' }, defaultFocusId: 'l', onAssign: () => {} } };

export const WithAFilter: Story = {
  name: 'In a card, with a filter',
  render: () => {
    const [f, setF] = useState('nosup');
    const match = (p: OrgPerson) => (f === 'nosup' ? !!p.noSupervisor : !!p.tags?.some((t) => t.label === 'On leave today'));
    return (
      <Card title="People by department" caption="Click anyone to see who they report to" actions={<Select size="sm" value={f} onChange={setF} options={[{ value: 'nosup', label: 'No working supervisor' }, { value: 'leave', label: 'On leave today' }]} />}>
        <OrgNavigator people={people} top={{ name: 'Olu Bankole', title: 'CEO' }} highlight={{ match, tone: f === 'nosup' ? 'amber' : 'sky' }} onAssign={() => {}} />
      </Card>
    );
  },
};
