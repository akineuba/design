import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { TableCard, TableToolbar, BulkBar } from './TableCard';
import { SummaryStrip } from '../SummaryStrip/SummaryStrip';
import { Tabs } from '../Tabs/Tabs';
import { SearchInput } from '../SearchInput/SearchInput';
import { FilterChip } from '../FilterChip/FilterChip';
import { Button } from '../Button/Button';
import { Table, type Column } from '../Table/Table';
import { Pagination } from '../Pagination/Pagination';
import { StatusPill } from '../StatusPill/StatusPill';
import { ColumnsIcon, DownloadIcon, TickCircleIcon } from '../../icons';

type R = { id: string; customer: string; amount: string; status: string };
const rows: R[] = [{ id: 'INV-0431', customer: 'Coral Health', amount: '₦2,400,000', status: 'Sent' }, { id: 'INV-0430', customer: 'Northwind Retail', amount: '₦845,500', status: 'Paid' }, { id: 'INV-0402', customer: 'Kora Studios', amount: '₦1,250,000', status: 'Overdue' }];
const cols: Column<R>[] = [{ key: 'id', header: 'Invoice', render: (r) => <a href="#" className="font-medium text-brand">{r.id}</a> }, { key: 'customer', header: 'Customer', primary: true }, { key: 'amount', header: 'Amount', align: 'right' }, { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status === 'Paid' ? 'success' : r.status === 'Overdue' ? 'danger' : 'info'}>{r.status}</StatusPill> }];
const meta = { title: 'Components/Data display/TableCard', component: TableCard, parameters: { layout: 'padded' }, args: { children: null } } satisfies Meta<typeof TableCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const FullPattern: Story = {
  name: 'Summary → tabs → toolbar → table → footer',
  render: () => {
    const [tab, setTab] = useState('all');
    const [sel, setSel] = useState<string[]>([]);
    return (
      <TableCard
        summary={<SummaryStrip segments={[{ label: 'Outstanding', value: '₦33.3M', context: '64 invoices' }, { label: 'Overdue', value: '₦6.7M', context: '9 invoices', tone: 'rose' }, { label: 'Paid last 30 days', value: '₦21.4M', context: '57 invoices' }]} />}
        tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'sent', label: 'Sent' }, { id: 'paid', label: 'Paid' }]} />}
        toolbar={<TableToolbar start={<><SearchInput placeholder="Search invoices" /><FilterChip label="Customer" /><FilterChip label="Date" value="This quarter" /></>} end={<><Button size="sm" variant="secondary" leadingIcon={<ColumnsIcon />}>Columns</Button><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Download</Button></>} />}
        bulkBar={sel.length ? <BulkBar count={sel.length} summary="Total ₦3.2M" onClear={() => setSel([])} actions={<Button size="sm" leadingIcon={<TickCircleIcon />}>Mark as paid</Button>} /> : undefined}
        footer={<Pagination page={1} pageSize={3} total={64} noun="invoices" />}
      >
        <Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} />
      </TableCard>
    );
  },
};
