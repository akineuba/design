import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { LineItems } from './LineItems';

const meta = { title: 'Components/Forms/LineItems', component: LineItems, parameters: { layout: 'padded' }, args: { columns: [], rows: [], onChange: () => {}, newRow: () => ({ id: '' }) } } satisfies Meta<typeof LineItems>;
export default meta;
type Story = StoryObj<typeof meta>;

type Line = { id: string; item: string; account: string; qty?: number; rate?: number; tax: string };
const ngn = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;
const accounts = [{ value: '4001', label: '4001 · Sales revenue' }, { value: '4002', label: '4002 · Service revenue' }];
const taxes = [{ value: 'vat', label: 'VAT 7.5%' }, { value: 'none', label: 'No tax' }];

function InvoiceLines({ readOnly }: { readOnly?: boolean }) {
  const [rows, setRows] = useState<Line[]>([
    { id: '1', item: 'ERP implementation: phase 2', account: '4002', qty: 1, rate: 850000, tax: 'vat' },
    { id: '2', item: 'User licences (annual)', account: '4001', qty: 25, rate: 12000, tax: 'vat' },
    { id: '3', item: 'On-site training', account: '4002', qty: 2, rate: 45000, tax: 'none' },
  ]);
  const amount = (r: Line) => (r.qty ?? 0) * (r.rate ?? 0);
  const sub = rows.reduce((s, r) => s + amount(r), 0);
  const vat = rows.filter((r) => r.tax === 'vat').reduce((s, r) => s + amount(r) * 0.075, 0);
  return (
    <LineItems<Line>
      readOnly={readOnly}
      rows={rows}
      onChange={setRows}
      newRow={() => ({ id: String(Date.now()), item: '', account: '', tax: 'vat' })}
      columns={[
        { key: 'item', label: 'Item', placeholder: 'Describe the item' },
        { key: 'account', label: 'Account', type: 'select', options: accounts, width: '180px' },
        { key: 'qty', label: 'Qty', type: 'number', width: '72px' },
        { key: 'rate', label: 'Rate (₦)', type: 'money', width: '120px' },
        { key: 'tax', label: 'Tax', type: 'select', options: taxes, width: '110px' },
        { key: 'id', label: 'Amount (₦)', type: 'computed', width: '130px', compute: (r) => amount(r).toLocaleString('en-NG', { minimumFractionDigits: 2 }) },
      ]}
      totals={[{ label: 'Subtotal', value: ngn(sub) }, { label: 'VAT (7.5%)', value: ngn(vat) }, { label: 'Total', value: ngn(sub + vat) }]}
    />
  );
}

export const Editable: Story = { name: 'Invoice lines', render: () => <div className="max-w-page"><InvoiceLines /></div> };
export const ReadOnly: Story = { name: 'Read only (view mode)', render: () => <div className="max-w-page"><InvoiceLines readOnly /></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...Editable, name: 'On a phone (stacked lines)', parameters: { viewport: { defaultViewport: 'phone' } } };
