import type { Meta, StoryObj } from '@storybook/react';
import { ColumnCustomizer } from './ColumnCustomizer';

const meta = { title: 'Components/Overlays/ColumnCustomizer', component: ColumnCustomizer, parameters: { layout: 'padded' }, args: { columns: [], visible: [], onApply: () => {} } } satisfies Meta<typeof ColumnCustomizer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const TrialBalance: Story = {
  name: 'Columns and report options',
  render: () => (
    <div className="flex h-[480px] justify-end">
      <ColumnCustomizer
        defaultOpen
        columns={[{ key: 'code', label: 'Account code', locked: true }, { key: 'name', label: 'Account name', locked: true }, { key: 'type', label: 'Account type' }, { key: 'opening', label: 'Opening balance' }, { key: 'debit', label: 'Debit' }, { key: 'credit', label: 'Credit' }, { key: 'closing', label: 'Closing balance' }]}
        visible={['code', 'name', 'debit', 'credit', 'closing']}
        options={[{ key: 'zero', label: 'Show zero balances' }, { key: 'inactive', label: 'Include inactive accounts' }]}
        enabledOptions={['zero']}
        onApply={() => {}}
      />
    </div>
  ),
};
