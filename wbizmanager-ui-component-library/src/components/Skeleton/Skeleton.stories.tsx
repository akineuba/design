import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton, SkeletonCard, SkeletonStatCard, SkeletonText, Loadable } from './Skeleton';
import { Grid } from '../Grid/Grid';
import { StatCard } from '../StatCard/StatCard';
import { Card } from '../Card/Card';
import { BarChart } from '../Charts/BarChart';
import { TableCard, TableToolbar } from '../TableCard/TableCard';
import { Table, type Column } from '../Table/Table';
import { SearchInput } from '../SearchInput/SearchInput';
import { StatusPill } from '../StatusPill/StatusPill';
import { Button } from '../Button/Button';
import { RefreshIcon, UsersIcon, WalletIcon, ReceiptIcon } from '../../icons';

const meta = { title: 'Components/Feedback/Skeleton', component: Skeleton, parameters: { layout: 'padded' } } satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Shapes: Story = {
  render: () => (
    <div className="flex w-popover flex-col gap-4">
      <SkeletonText lines={3} />
      <div className="flex items-center gap-2.5"><Skeleton shape="circle" className="size-avatar" /><span className="flex flex-1 flex-col gap-1.5"><Skeleton width="60%" /><Skeleton width="35%" /></span></div>
      <Skeleton shape="block" height={96} />
    </div>
  ),
};

/** Ready-made stand-ins that keep the layout of the real thing. */
export const Presets: Story = {
  render: () => (
    <div className="flex max-w-page flex-col gap-3">
      <Grid cols="4">{[0, 1, 2, 3].map((i) => <SkeletonStatCard key={i} />)}</Grid>
      <Grid cols="main-side"><SkeletonCard title="Payroll cost" body="chart" /><SkeletonCard title="Celebrations" body="list" /></Grid>
    </div>
  ),
};

type Row = { id: string; name: string; amount: string; status: 'Paid' | 'Overdue' };
const rows: Row[] = [
  { id: 'INV-0418', name: 'Quantum Solutions', amount: '₦1,420,000', status: 'Paid' },
  { id: 'INV-0417', name: 'Northwind Retail', amount: '₦845,500', status: 'Overdue' },
  { id: 'INV-0416', name: 'Bluechip Foods', amount: '₦415,000', status: 'Paid' },
];
const cols: Column<Row>[] = [
  { key: 'id', header: 'Invoice', primary: true },
  { key: 'name', header: 'Customer' },
  { key: 'amount', header: 'Amount', align: 'right' },
  { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status === 'Paid' ? 'success' : 'danger'}>{r.status}</StatusPill> },
];

/** Tables keep their headers, toolbar and footer; only the rows are placeholders. */
export const TableLoading: Story = {
  name: 'Table loading',
  render: () => (
    <div className="max-w-page">
      <TableCard toolbar={<TableToolbar start={<SearchInput placeholder="Search invoices" />} />}>
        <Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable loading={4} />
      </TableCard>
    </div>
  ),
};

function Dashboard() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1600);
    return () => clearTimeout(t);
  }, [loading]);
  const stats = [
    { icon: <WalletIcon />, label: 'Net pay', value: '₦15.2M' },
    { icon: <ReceiptIcon />, label: 'PAYE tax', value: '₦2.8M', tone: 'violet' as const },
    { icon: <UsersIcon />, label: 'Employees paid', value: '248', tone: 'violet' as const },
  ];
  return (
    <div className="flex max-w-page flex-col gap-3">
      <div><Button size="sm" variant="secondary" leadingIcon={<RefreshIcon />} onClick={() => setLoading(true)}>Reload</Button></div>
      <Grid cols="3">
        {stats.map((s) => (
          <Loadable key={s.label} loading={loading} skeleton={<SkeletonStatCard />}>
            <StatCard icon={s.icon} tone={s.tone} label={s.label} value={s.value} context="October 2024" />
          </Loadable>
        ))}
      </Grid>
      <Loadable loading={loading} skeleton={<SkeletonCard title="Payroll cost" body="chart" />}>
        <Card title="Payroll cost" caption="₦ millions">
          <BarChart categories={['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']} series={[{ name: 'Net pay', color: 'chart-1', values: [11, 12, 12.4, 13, 14.6, 15.2] }]} />
        </Card>
      </Loadable>
      <TableCard>
        <Table columns={cols} rows={rows} rowKey={(r) => r.id} loading={loading && 3} />
      </TableCard>
    </div>
  );
}

/** Skeletons show while data loads, then the real content fades in. Press Reload to see it again. */
export const LoadingToLoaded: Story = { name: 'Loading → loaded', render: () => <Dashboard /> };
