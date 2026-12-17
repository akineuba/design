import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid, Stack } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { DetailHeader } from '../components/DetailHeader/DetailHeader';
import { Card, CardLink } from '../components/Card/Card';
import { StatCard } from '../components/StatCard/StatCard';
import { LineChart } from '../components/Charts/LineChart';
import { Legend } from '../components/Legend/Legend';
import { Select } from '../components/Select/Select';
import { Button } from '../components/Button/Button';
import { List, ListItem } from '../components/ListItem/ListItem';
import { Avatar, AvatarLabel } from '../components/Avatar/Avatar';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { ActivityTimeline } from '../components/Timeline/Timeline';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { ColumnsIcon, DownloadIcon, EditIcon, EyeIcon, MailIcon, PlusIcon, PrinterIcon, ReceiptIcon, SendIcon, TickCircleIcon, TrashIcon, UsersIcon, WalletIcon, CartIcon, CopyIcon, MoneyReceiveIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/Sales', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

function SalesOverview() {
  const [period, setPeriod] = useState('ytd');
  return (
    <Screen page="sales/overview" crumbs={[{ label: 'Sales' }, { label: 'Overview' }]}>
      <Page entrance="sales/overview">
        <PageHeader
          title="Sales"
          description="Year to date · 1 Jan – 24 Oct 2024"
          actions={<><Select size="md" value={period} onChange={setPeriod} options={[{ value: 'ytd', label: 'Year to date' }, { value: 'q3', label: 'Q3 2024' }]} className="w-menu" /><Button leadingIcon={<PlusIcon />}>New invoice</Button></>}
        />
        <Grid cols="4">
          <StatCard icon={<CartIcon />} label="Revenue" value="₦184.6M" trend={{ value: '12.4%', direction: 'up', label: 'vs last year' }} spark={[12, 14, 13, 16, 18, 17, 19, 21, 22, 24]} href="#" />
          <StatCard icon={<MoneyReceiveIcon />} tone="green" label="Received" value="₦151.3M" trend={{ value: '9.8%', direction: 'up', label: 'vs last year' }} href="#" />
          <StatCard icon={<ReceiptIcon />} tone="amber" label="Outstanding" value="₦33.3M" context="64 open invoices" href="#" />
          <StatCard icon={<UsersIcon />} tone="violet" label="Active customers" value="312" trend={{ value: '18', direction: 'up', label: 'new this quarter' }} href="#" />
        </Grid>
        <Grid cols="2-1">
          <Card title="Revenue" caption="Monthly, ₦ millions" actions={<Legend items={[{ label: '2024', color: 'brand' }, { label: '2023', color: 'chart-2' }]} />}>
            <LineChart
              height="lg"
              format={(v) => `${v}M`}
              categories={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']}
              series={[
                { name: '2024', values: [14, 15.5, 16, 17.8, 18.2, 17.6, 19.4, 20.1, 21.6, 24.4] },
                { name: '2023', color: 'chart-2', dashed: true, values: [12, 13.1, 14.2, 14.8, 15.1, 15.9, 16.4, 16.2, 17.8, 18.3] },
              ]}
            />
          </Card>
          <Card title="Receivables" caption="By age" actions={<CardLink>Aging report</CardLink>}>
            <p className="text-2xl font-heading tracking-tight text-fg">₦33.3M</p>
            <p className="mb-3 text-caption text-fg-muted">64 open invoices</p>
            <BreakdownBar
              legend="stacked"
              segments={[
                { label: 'Not yet due', value: 18.2, color: 'chart-1', display: '₦18.2M' },
                { label: '1–30 days', value: 8.4, color: 'amber', display: '₦8.4M' },
                { label: '31–60 days', value: 4.1, color: 'rose', display: '₦4.1M' },
                { label: 'Over 60 days', value: 2.6, color: 'violet', display: '₦2.6M' },
              ]}
            />
          </Card>
        </Grid>
        <Grid cols="2">
          <Card title="Top customers" caption="By revenue, year to date" actions={<CardLink>View all</CardLink>}>
            <List>
              {[['Zenith Logistics', '₦24.1M', '38 invoices'], ['Bluechip Foods', '₦18.7M', '22 invoices'], ['Northwind Retail', '₦15.2M', '41 invoices'], ['Coral Health', '₦11.9M', '12 invoices']].map(([n, v, m]) => (
                <ListItem key={n} leading={<Avatar name={n} size="md" />} title={n} subtitle={m} trailing={v} />
              ))}
            </List>
          </Card>
          <Card title="Due this week" caption="6 invoices · ₦7.9M" actions={<CardLink>View all</CardLink>}>
            <List>
              {[['INV-0431', 'Coral Health', '₦2.4M', 'Due Mon', 'warning', 'Due soon'], ['INV-0427', 'Zenith Logistics', '₦1.8M', 'Due Tue', 'warning', 'Due soon'], ['INV-0402', 'Kora Studios', '₦1.2M', '5 days late', 'danger', 'Overdue'], ['INV-0429', 'Bluechip Foods', '₦0.9M', 'Due Fri', 'info', 'Sent']].map(([id, c, v, d, k, l]) => (
                <ListItem key={id} leading={<IconBadge icon={<ReceiptIcon />} tone={k === 'danger' ? 'rose' : 'brand'} />} title={`${id} · ${c}`} subtitle={d} trailing={<span className="flex items-center gap-2.5"><span className="text-table font-semibold text-fg">{v}</span><StatusPill kind={k as StatusKind}>{l}</StatusPill></span>} />
              ))}
            </List>
          </Card>
        </Grid>
      </Page>
    </Screen>
  );
}

interface Inv { id: string; customer: string; date: string; due: string; amount: string; balance: string; status: [StatusKind, string]; late?: string }
const invoices: Inv[] = [
  { id: 'INV-0431', customer: 'Coral Health', date: '10 Oct', due: '28 Oct', amount: '₦2,400,000', balance: '₦2,400,000', status: ['info', 'Sent'] },
  { id: 'INV-0430', customer: 'Northwind Retail', date: '9 Oct', due: '24 Oct', amount: '₦845,500', balance: '₦0', status: ['success', 'Paid'] },
  { id: 'INV-0429', customer: 'Bluechip Foods', date: '8 Oct', due: '25 Oct', amount: '₦915,000', balance: '₦415,000', status: ['warning', 'Partly paid'] },
  { id: 'INV-0427', customer: 'Zenith Logistics', date: '5 Oct', due: '22 Oct', amount: '₦1,800,000', balance: '₦1,800,000', status: ['info', 'Sent'] },
  { id: 'INV-0418', customer: 'Chioma Eze', date: '28 Sep', due: '12 Oct', amount: '₦1,200,000', balance: '₦0', status: ['success', 'Paid'] },
  { id: 'INV-0402', customer: 'Kora Studios', date: '20 Sep', due: '19 Oct', amount: '₦1,250,000', balance: '₦1,250,000', status: ['danger', 'Overdue'], late: 'Overdue by 5 days' },
  { id: 'INV-0399', customer: 'Lagos Tech Hub', date: '18 Sep', due: '2 Oct', amount: '₦640,000', balance: '₦640,000', status: ['danger', 'Overdue'], late: 'Overdue by 22 days' },
  { id: 'INV-0432', customer: 'Coral Health', date: '24 Oct', due: '—', amount: '₦380,000', balance: '₦380,000', status: ['neutral', 'Draft'] },
];

function Invoices() {
  const [tab, setTab] = useState('all');
  const cols: Column<Inv>[] = [
    { key: 'id', header: 'Invoice', render: (r) => <a href="#" className="font-medium text-brand">{r.id}</a> },
    { key: 'customer', header: 'Customer', primary: true, render: (r) => <AvatarLabel name={r.customer} /> },
    { key: 'date', header: 'Date' },
    { key: 'due', header: 'Due', render: (r) => (r.late ? <div><p className="text-rose-ink">{r.due}</p><p className="text-caption text-rose-ink">{r.late}</p></div> : r.due) },
    { key: 'amount', header: 'Amount', align: 'right' },
    { key: 'balance', header: 'Balance', align: 'right', render: (r) => <span className="font-medium text-fg">{r.balance}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
  ];
  return (
    <Screen page="sales/invoices" crumbs={[{ label: 'Sales' }, { label: 'Invoices' }]} search="Search invoices">
      <Page entrance="sales/invoices">
        <PageHeader title="Invoices" description="Bill customers and track what you're owed" actions={<><Button variant="secondary" leadingIcon={<DownloadIcon />}>Import</Button><Button leadingIcon={<PlusIcon />}>New invoice</Button></>} />
        <TableCard
          summary={
            <SummaryStrip
              segments={[
                { label: 'Outstanding', value: '₦33.3M', context: '64 invoices' },
                { label: 'Overdue', value: '₦6.7M', context: '9 invoices', tone: 'rose' },
                { label: 'Due in 30 days', value: '₦18.2M', context: '41 invoices' },
                { label: 'Paid last 30 days', value: '₦21.4M', context: '57 invoices' },
              ]}
              breakdown={[{ label: 'Paid', value: 21.4, color: 'green' }, { label: 'Due', value: 18.2, color: 'chart-2' }, { label: 'Overdue', value: 6.7, color: 'rose' }]}
            />
          }
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'overdue', label: 'Overdue' }, { id: 'paid', label: 'Paid' }]} />}
          toolbar={<TableToolbar start={<><SearchInput placeholder="Search invoices" /><FilterChip label="Customer" /><FilterChip label="Date" value="This quarter" /><FilterChip label="Amount" /></>} end={<><Button size="sm" variant="secondary" leadingIcon={<ColumnsIcon />}>Columns</Button><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button></>} />}
          footer={<Pagination page={1} pageSize={8} total={64} noun="invoices" />}
        >
          <Table columns={cols} rows={invoices} rowKey={(r) => r.id} selectable rowActions={(r) => <ActionMenu label={`Actions for ${r.id}`} items={[{ label: 'View', icon: <EyeIcon /> }, { label: 'Edit', icon: <EditIcon /> }, { label: 'Receive payment', icon: <MoneyReceiveIcon /> }, { label: 'Duplicate', icon: <CopyIcon /> }, { label: 'Void', icon: <TrashIcon />, tone: 'danger' }]} />} />
        </TableCard>
      </Page>
    </Screen>
  );
}

const lines = [
  ['Website redesign — discovery', '1', '₦650,000'],
  ['UI design, 24 screens', '24', '₦1,200,000'],
  ['Front-end build (sprint 1)', '1', '₦850,000'],
];

function InvoiceDetail() {
  return (
    <Screen page="sales/invoices" crumbs={[{ label: 'Sales' }, { label: 'Invoices', href: '#' }, { label: 'INV-0402' }]}>
      <Page entrance="sales/invoices">
        <DetailHeader
          back={{ label: 'Invoices' }}
          leading={<IconBadge icon={<ReceiptIcon />} size="lg" />}
          title="INV-0402"
          status={<StatusPill kind="danger">Overdue</StatusPill>}
          meta={['Kora Studios', 'Issued 20 Sep 2024', 'Due 19 Oct 2024']}
          actions={<><Button variant="secondary" leadingIcon={<PrinterIcon />}>Print</Button><Button variant="secondary" leadingIcon={<SendIcon />}>Send reminder</Button><Button leadingIcon={<MoneyReceiveIcon />}>Receive payment</Button></>}
        />
        <Grid cols="main-side">
          <Card padding="none">
            <div className="mx-auto flex w-full max-w-paper flex-col gap-6 p-4 md:p-8">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-2xl font-heading tracking-tight text-fg">Invoice</p>
                  <p className="text-base text-fg-muted">INV-0402</p>
                </div>
                <div className="text-right text-table text-fg-secondary">
                  <p className="font-semibold text-fg">Wragby Solutions Ltd</p>
                  <p>14 Adeola Odeku St, Victoria Island</p>
                  <p>Lagos, Nigeria</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4 text-table">
                <div><p className="text-fg-muted">Billed to</p><p className="font-medium text-fg">Kora Studios</p><p className="text-fg-secondary">accounts@korastudios.ng</p></div>
                <div><p className="text-fg-muted">Issued</p><p className="font-medium text-fg">20 Sep 2024</p></div>
                <div><p className="text-fg-muted">Due</p><p className="font-medium text-fg">19 Oct 2024</p></div>
              </div>
              <table className="w-full text-table">
                <thead><tr className="border-b border-line text-caption text-fg-muted"><th className="py-2 text-left font-medium">Item</th><th className="py-2 text-right font-medium">Qty</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
                <tbody>{lines.map(([d, q, a]) => <tr key={d} className="border-b border-line-subtle"><td className="py-2.5 text-fg">{d}</td><td className="py-2.5 text-right">{q}</td><td className="py-2.5 text-right tabular-nums">{a}</td></tr>)}</tbody>
              </table>
              <div className="ml-auto flex w-popover flex-col gap-1.5 text-table">
                <p className="flex justify-between"><span className="text-fg-muted">Subtotal</span><span>₦2,700,000</span></p>
                <p className="flex justify-between"><span className="text-fg-muted">VAT 7.5%</span><span>₦202,500</span></p>
                <p className="flex justify-between"><span className="text-fg-muted">Paid</span><span>−₦1,652,500</span></p>
                <p className="flex justify-between border-t border-line pt-2 text-md font-semibold text-fg"><span>Balance due</span><span>₦1,250,000</span></p>
              </div>
            </div>
          </Card>
          <Stack className="[&>*]:flex-none">
            <Card title="Balance due">
              <p className="text-2xl font-heading tracking-tight text-rose-ink">₦1,250,000</p>
              <p className="text-caption text-fg-muted">Overdue by 5 days · of ₦2,902,500</p>
              <BreakdownBar className="mt-3" segments={[{ label: 'Paid', value: 1652500, color: 'green', display: '₦1.65M' }, { label: 'Due', value: 1250000, color: 'rose', display: '₦1.25M' }]} />
            </Card>
            <Card title="Customer">
              <ListItem leading={<Avatar name="Kora Studios" size="lg" />} title="Kora Studios" subtitle="accounts@korastudios.ng" />
              <DescriptionList className="mt-2" items={[{ label: 'Open balance', value: '₦3.1M' }, { label: 'Payment terms', value: 'Net 30' }, { label: 'Avg. days to pay', value: '34 days' }]} />
            </Card>
            <Card title="Activity">
              <ActivityTimeline
                events={[
                  { icon: <MailIcon />, title: 'Reminder sent', meta: 'To accounts@korastudios.ng', time: '22 Oct' },
                  { icon: <WalletIcon />, tone: 'green', title: 'Part payment received', meta: '₦1,652,500 · Bank transfer', time: '4 Oct' },
                  { icon: <SendIcon />, title: 'Invoice sent', meta: 'By Ada Okafor', time: '20 Sep' },
                  { icon: <TickCircleIcon />, title: 'Invoice created', time: '20 Sep' },
                ]}
              />
            </Card>
          </Stack>
        </Grid>
      </Page>
    </Screen>
  );
}

export const Overview: Story = { render: () => <SalesOverview /> };
export const InvoicesList: Story = { name: 'Invoices', render: () => <Invoices /> };
export const Invoice: Story = { name: 'Invoice detail', render: () => <InvoiceDetail /> };

// The same screens on a phone (390px). UI Rules › Phones.
export const OverviewPhone: Story = { ...Overview, name: 'Overview · phone', parameters: { ...Overview.parameters, ...onPhone } };
export const InvoicesListPhone: Story = { ...InvoicesList, name: 'Invoices · phone', parameters: { ...InvoicesList.parameters, ...onPhone } };
export const InvoicePhone: Story = { ...Invoice, name: 'Invoice detail · phone', parameters: { ...Invoice.parameters, ...onPhone } };
