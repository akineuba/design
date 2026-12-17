import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid, Stack } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Card, CardLink } from '../components/Card/Card';
import { StatCard } from '../components/StatCard/StatCard';
import { HighlightCard } from '../components/HighlightCard/HighlightCard';
import { BarChart } from '../components/Charts/BarChart';
import { Legend } from '../components/Legend/Legend';
import { Select } from '../components/Select/Select';
import { Button } from '../components/Button/Button';
import { List, ListItem } from '../components/ListItem/ListItem';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { AvatarLabel } from '../components/Avatar/Avatar';
import { StatusPill } from '../components/StatusPill/StatusPill';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { ActivityTimeline, ProgressTimeline } from '../components/Timeline/Timeline';
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { SidePanel, PanelSection, PanelTiles } from '../components/SidePanel/SidePanel';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { Callout } from '../components/Callout/Callout';
import { ColumnsIcon, DownloadIcon, EditIcon, EyeIcon, PlusIcon, TickCircleIcon, TrashIcon, UsersIcon, WalletIcon, ReceiptIcon, BanknoteIcon, CopyIcon } from '../icons';
import type { StatusKind } from '../components/StatusPill/StatusPill';

const meta: Meta = { title: 'Sample Screens/Payroll', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

function PayrollDashboard({ collapsed = false }: { collapsed?: boolean }) {
  const [period, setPeriod] = useState('6m');
  return (
    <Screen page="human-resources/payroll-management/dashboard" collapsed={collapsed} crumbs={[{ label: 'HR' }, { label: 'Payroll' }, { label: 'Dashboard' }]}>
      <Page entrance="human-resources/payroll-management/dashboard">
        <PageHeader
          title="Payroll"
          description="October 2024 · 248 employees on payroll"
          actions={<><Button variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button><Button leadingIcon={<PlusIcon />}>New pay run</Button></>}
        />
        <Grid cols="4">
          <StatCard icon={<WalletIcon />} label="Net pay · Oct" value="₦15.2M" trend={{ value: '4.2%', direction: 'up', label: 'vs Sep' }} spark={[11, 12, 12.4, 13.1, 14.6, 15.2]} />
          <StatCard icon={<ReceiptIcon />} tone="violet" label="PAYE tax · Oct" value="₦2.8M" trend={{ value: '1.1%', direction: 'up', good: 'down', label: 'vs Sep' }} />
          <StatCard icon={<UsersIcon />} tone="sky" label="Employees paid" value="248" context="6 joined this month" />
          <StatCard icon={<BanknoteIcon />} tone="green" label="Pension remitted" value="₦1.9M" trend={{ value: '2.0%', direction: 'up', label: 'vs Sep' }} />
        </Grid>
        <Grid cols="2-1">
          <Card
            title="Payroll cost"
            caption="Net pay, tax and pension, ₦ millions"
            actions={<Select size="sm" value={period} onChange={setPeriod} options={[{ value: '6m', label: 'Last 6 months' }, { value: '12m', label: 'Last 12 months' }]} />}
          >
            <BarChart
              categories={months}
              highlight={5}
              height="lg"
              format={(v) => `${v}M`}
              series={[
                { name: 'Net pay', color: 'chart-1', values: [11, 12, 12.4, 13.1, 14.6, 15.2] },
                { name: 'PAYE tax', color: 'chart-2', values: [2.1, 2.3, 2.4, 2.6, 2.7, 2.8] },
                { name: 'Pension', color: 'chart-3', values: [1.4, 1.5, 1.6, 1.7, 1.8, 1.9] },
              ]}
            />
            <Legend className="mt-auto pt-3" items={[{ label: 'Net pay', color: 'chart-1' }, { label: 'PAYE tax', color: 'chart-2' }, { label: 'Pension', color: 'chart-3' }]} />
          </Card>
          <Stack>
            <HighlightCard
              eyebrow="Next pay run · 28 Oct"
              value="₦15.2M"
              caption="248 employees · awaiting your approval"
              action={<Button variant="inverse" size="sm">Review pay run</Button>}
            />
            <Card title="Cost by department" caption="October">
              <BreakdownBar
                legend="stacked"
                segments={[
                  { label: 'Engineering', value: 6.1, color: 'chart-1', display: '₦6.1M' },
                  { label: 'Sales', value: 3.4, color: 'chart-2', display: '₦3.4M' },
                  { label: 'Operations', value: 2.9, color: 'chart-3', display: '₦2.9M' },
                  { label: 'Finance & HR', value: 2.8, color: 'chart-4', display: '₦2.8M' },
                ]}
              />
            </Card>
          </Stack>
        </Grid>
        <Grid cols="2">
          <Card title="Upcoming" caption="Next 14 days" actions={<CardLink>View all</CardLink>}>
            <List>
              <ListItem leading={<IconBadge icon={<ReceiptIcon />} />} title="PAYE remittance" subtitle="Due 10 Nov · ₦2.8M" trailing={<StatusPill kind="warning">Due soon</StatusPill>} />
              <ListItem leading={<IconBadge icon={<BanknoteIcon />} />} title="Pension remittance" subtitle="Due 14 Nov · ₦1.9M" trailing={<StatusPill kind="neutral">Scheduled</StatusPill>} />
              <ListItem leading={<IconBadge icon={<WalletIcon />} />} title="Q4 bonus run" subtitle="Draft · 32 employees" trailing={<StatusPill kind="info">In progress</StatusPill>} />
            </List>
          </Card>
          <Card title="Recent activity" actions={<CardLink>View all</CardLink>}>
            <ActivityTimeline
              events={[
                { icon: <TickCircleIcon />, tone: 'green', title: 'September run paid', meta: '₦14.6M to 242 employees', time: '28 Sep' },
                { icon: <EditIcon />, title: 'Salary updated: Tobi Adeyemi', meta: 'By Ada Okafor', time: '2 Oct' },
                { icon: <PlusIcon />, title: '6 employees added', meta: 'Engineering, Sales', time: '4 Oct' },
              ]}
            />
          </Card>
        </Grid>
      </Page>
    </Screen>
  );
}

interface Run { id: string; name: string; period: string; employees: number; gross: number; net: number; status: [StatusKind, string]; by: string }
const runs: Run[] = [
  { id: 'PR-2024-10', name: 'October 2024', period: '1–31 Oct', employees: 248, gross: 19.9, net: 15.2, status: ['warning', 'Awaiting approval'], by: 'Ada Okafor' },
  { id: 'PR-2024-B3', name: 'Q3 bonus', period: '1 Jul–30 Sep', employees: 32, gross: 4.1, net: 3.2, status: ['info', 'In review'], by: 'Kunle Bello' },
  { id: 'PR-2024-09', name: 'September 2024', period: '1–30 Sep', employees: 242, gross: 19.1, net: 14.6, status: ['success', 'Paid'], by: 'Ada Okafor' },
  { id: 'PR-2024-08', name: 'August 2024', period: '1–31 Aug', employees: 240, gross: 17.2, net: 13.1, status: ['success', 'Paid'], by: 'Ada Okafor' },
  { id: 'PR-2024-07', name: 'July 2024', period: '1–31 Jul', employees: 236, gross: 16.3, net: 12.4, status: ['success', 'Paid'], by: 'Kunle Bello' },
  { id: 'PR-2024-OT', name: 'Overtime adjustment', period: '1–30 Jun', employees: 18, gross: 0.6, net: 0.5, status: ['danger', 'Rejected'], by: 'Kunle Bello' },
  { id: 'PR-2024-06', name: 'June 2024', period: '1–30 Jun', employees: 231, gross: 15.8, net: 12.0, status: ['success', 'Paid'], by: 'Ada Okafor' },
  { id: 'PR-2024-D1', name: 'November 2024', period: '1–30 Nov', employees: 250, gross: 0, net: 0, status: ['neutral', 'Draft'], by: 'Ada Okafor' },
];

function PayRuns({ panel = true }: { panel?: boolean }) {
  const [tab, setTab] = useState('all');
  const [selected, setSelected] = useState<string[]>(['PR-2024-B3', 'PR-2024-10']);
  const [open, setOpen] = useState<string | null>(panel ? 'PR-2024-10' : null);
  const cols: Column<Run>[] = [
    { key: 'name', header: 'Pay run', primary: true, render: (r) => <div><p className="font-medium text-fg">{r.name}</p><p className="text-caption text-fg-muted">{r.id}</p></div> },
    { key: 'period', header: 'Period' },
    { key: 'employees', header: 'Employees', align: 'right' },
    { key: 'gross', header: 'Gross', align: 'right', render: (r) => (r.gross ? `₦${r.gross}M` : '—') },
    { key: 'net', header: 'Net pay', align: 'right', render: (r) => (r.net ? <span className="font-medium text-fg">₦{r.net}M</span> : '—') },
    { key: 'by', header: 'Prepared by', render: (r) => <AvatarLabel name={r.by} size="xs" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
  ];
  const sel = runs.filter((r) => selected.includes(r.id));
  return (
    <Screen page="human-resources/payroll-management/payroll-runs" crumbs={[{ label: 'HR' }, { label: 'Payroll' }, { label: 'Pay runs' }]}>
      <Page entrance="human-resources/payroll-management/payroll-runs">
        <PageHeader title="Pay runs" description="Prepare, approve and pay salaries" actions={<Button leadingIcon={<PlusIcon />}>New pay run</Button>} />
        <TableCard
          summary={
            <SummaryStrip
              segments={[
                { label: 'Paid this year', value: '₦132.4M', context: '10 pay runs' },
                { label: 'Awaiting approval', value: '₦15.2M', context: '1 pay run', tone: 'amber' },
                { label: 'In review', value: '₦3.2M', context: '1 pay run' },
                { label: 'Rejected', value: '₦0.5M', context: 'Needs changes', tone: 'rose' },
              ]}
            />
          }
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'review', label: 'In review' }, { id: 'approval', label: 'Awaiting approval' }, { id: 'paid', label: 'Paid' }]} />}
          toolbar={<TableToolbar start={<><SearchInput placeholder="Search pay runs" /><FilterChip label="Period" /><FilterChip label="Prepared by" /></>} end={<><Button size="sm" variant="secondary" leadingIcon={<ColumnsIcon />}>Columns</Button><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button></>} />}
          bulkBar={selected.length ? <BulkBar count={selected.length} summary={`Net ₦${sel.reduce((s, r) => s + r.net, 0).toFixed(1)}M`} onClear={() => setSelected([])} actions={<><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button><Button size="sm" leadingIcon={<TickCircleIcon />}>Approve</Button></>} /> : undefined}
          footer={<Pagination page={1} pageSize={8} total={14} noun="pay runs" />}
        >
          <Table
            columns={cols}
            rows={runs}
            rowKey={(r) => r.id}
            selectable
            selected={selected}
            onSelectedChange={setSelected}
            activeKey={open ?? undefined}
            onRowClick={(r) => setOpen(r.id)}
            rowActions={(r) => <ActionMenu label={`Actions for ${r.id}`} items={[{ label: 'View', icon: <EyeIcon /> }, { label: 'Edit', icon: <EditIcon /> }, { label: 'Duplicate', icon: <CopyIcon /> }, { label: 'Delete', icon: <TrashIcon />, tone: 'danger' }]} />}
          />
        </TableCard>
      </Page>
      <SidePanel
        open={!!open}
        onClose={() => setOpen(null)}
        status={<StatusPill kind="warning">Awaiting approval</StatusPill>}
        title="October 2024"
        meta="PR-2024-10 · 1–31 Oct · Pays 28 Oct"
        footer={<><Button variant="destructive">Reject</Button><Button leadingIcon={<TickCircleIcon />}>Approve pay run</Button></>}
      >
        <PanelTiles items={[{ label: 'Gross', value: '₦19.9M' }, { label: 'Deductions', value: '₦4.7M' }, { label: 'Net pay', value: '₦15.2M' }]} />
        <Callout kind="warning" title="3 employees have no bank details">They will be skipped until their details are added.</Callout>
        <PanelSection title="Details">
          <DescriptionList items={[{ label: 'Employees', value: '248' }, { label: 'Pay date', value: '28 Oct 2024' }, { label: 'Bank', value: 'GTBank ••4821' }, { label: 'Prepared by', value: <AvatarLabel name="Ada Okafor" size="xs" /> }]} />
        </PanelSection>
        <PanelSection title="Approval">
          <ProgressTimeline
            steps={[
              { title: 'Prepared', meta: 'Ada Okafor · 20 Oct, 10:12', state: 'done' },
              { title: 'Reviewed by HR', meta: 'Kunle Bello · 21 Oct, 14:40', state: 'done' },
              { title: 'Finance approval', meta: 'Waiting for you', state: 'current' },
              { title: 'Paid', state: 'upcoming' },
            ]}
          />
        </PanelSection>
      </SidePanel>
    </Screen>
  );
}

export const Dashboard: Story = { render: () => <PayrollDashboard /> };
export const PayRunsWithPanel: Story = { name: 'Pay runs (side panel)', render: () => <PayRuns /> };
export const PayRunsTable: Story = { name: 'Pay runs', render: () => <PayRuns panel={false} /> };
export const DashboardCollapsedMenu: Story = { name: 'Dashboard (collapsed menu)', render: () => <PayrollDashboard collapsed /> };

// The same screens on a phone (390px). UI Rules › Phones.
export const DashboardPhone: Story = { ...Dashboard, name: 'Dashboard · phone', parameters: { ...Dashboard.parameters, ...onPhone } };
export const PayRunsTablePhone: Story = { ...PayRunsTable, name: 'Pay runs · phone', parameters: { ...PayRunsTable.parameters, ...onPhone } };
export const PayRunsWithPanelPhone: Story = { ...PayRunsWithPanel, name: 'Pay runs (side panel) · phone', parameters: { ...PayRunsWithPanel.parameters, ...onPhone } };
