import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { FilterPopover } from './FilterPopover';
import { Select } from '../Select/Select';
import { DateRangePicker } from '../DatePicker/DatePicker';
import { MultiSelect } from '../MultiSelect/MultiSelect';
import { TableToolbar } from '../TableCard/TableCard';
import { SearchInput } from '../SearchInput/SearchInput';
import { FilterChip } from '../FilterChip/FilterChip';

const meta = { title: 'Components/Overlays/FilterPopover', component: FilterPopover, parameters: { layout: 'padded' }, args: { children: null } } satisfies Meta<typeof FilterPopover>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo() {
  const [dept, setDept] = useState<string[]>(['finance', 'ops']);
  const [type, setType] = useState('full');
  return (
    <div className="h-[420px] rounded-xl border border-line bg-surface">
      <TableToolbar
        start={<>
          <SearchInput placeholder="Search employees" />
          <FilterChip label="Status" value="Active" />
          <FilterPopover count={2} defaultOpen onClear={() => {}}>
            <MultiSelect label="Department" options={[{ value: 'finance', label: 'Finance' }, { value: 'ops', label: 'Operations' }, { value: 'hr', label: 'Human Resources' }, { value: 'sales', label: 'Sales' }]} value={dept} onChange={setDept} />
            <Select label="Employment type" value={type} onChange={setType} options={[{ value: 'full', label: 'Full time' }, { value: 'contract', label: 'Contract' }, { value: 'intern', label: 'Intern' }]} />
            <DateRangePicker label="Start date" placeholder="Any time" />
          </FilterPopover>
        </>}
      />
    </div>
  );
}
export const InAToolbar: Story = { name: 'In a table toolbar', render: () => <Demo /> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...InAToolbar, name: 'On a phone (bottom sheet)', parameters: { viewport: { defaultViewport: 'phone' } } };
