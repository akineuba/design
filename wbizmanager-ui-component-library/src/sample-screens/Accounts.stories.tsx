import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Card, CardLink } from '../components/Card/Card';
import { StatCard } from '../components/StatCard/StatCard';
import { BarChart } from '../components/Charts/BarChart';
import { Legend } from '../components/Legend/Legend';
import { Select } from '../components/Select/Select';
import { Button } from '../components/Button/Button';
import { List, ListItem } from '../components/ListItem/ListItem';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { StatusPill } from '../components/StatusPill/StatusPill';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { ProgressBar } from '../components/ProgressBar/ProgressBar';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { cx } from '../utils/cx';
import { ArrowDownRightIcon, ArrowUpRightIcon, BankIcon, LinkIcon, PlusIcon, RefreshIcon, WalletIcon, CoinIcon, ReceiptIcon, BookIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/Accounts', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

function AccountsOverview() {
  const [period, setPeriod] = useState('6m');
  return (
    <Screen page="accounting/overview" crumbs={[{ label: 'Accounts' }, { label: 'Overview' }]}>
      <Page entrance="accounting/overview">
        <PageHeader title="Accounts" description="Financial position at 24 October 2024" actions={<><Button variant="secondary" leadingIcon={<BookIcon />}>New journal</Button><Button leadingIcon={<PlusIcon />}>Record expense</Button></>} />
        <Grid cols="4">
          <StatCard icon={<BankIcon />} label="Cash in bank" value="₦86.4M" trend={{ value: '6.1%', direction: 'up', label: 'vs Sep' }} spark={[62, 70, 68, 74, 81, 86]} />
          <StatCard icon={<ArrowDownRightIcon />} tone="green" label="Money in · Oct" value="₦42.7M" trend={{ value: '8.3%', direction: 'up', label: 'vs Sep' }} />
          <StatCard icon={<ArrowUpRightIcon />} tone="rose" label="Money out · Oct" value="₦37.6M" trend={{ value: '2.4%', direction: 'up', good: 'down', label: 'vs Sep' }} />
          <StatCard icon={<CoinIcon />} tone="violet" label="Net profit · YTD" value="₦28.9M" context="15.7% margin" />
        </Grid>
        <Grid cols="2-1">
          <Card title="Cash flow" caption="Money in, money out and net, ₦ millions" actions={<Select size="sm" value={period} onChange={setPeriod} options={[{ value: '6m', label: 'Last 6 months' }, { value: '12m', label: 'Last 12 months' }]} />}>
            <BarChart
              mode="grouped"
              height="lg"
              format={(v) => `${v}M`}
              categories={['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']}
              series={[{ name: 'Money in', color: 'green', values: [31, 34, 29, 36, 39.4, 42.7] }, { name: 'Money out', color: 'rose', values: [-28, -30, -31, -33, -36.7, -37.6] }]}
              line={{ name: 'Net', values: [3, 4, -2, 3, 2.7, 5.1] }}
            />
            <Legend className="mt-auto pt-3" items={[{ label: 'Money in', color: 'green' }, { label: 'Money out', color: 'rose' }, { label: 'Net', color: 'brand' }]} />
          </Card>
          <Card title="Bank accounts" caption="4 accounts" actions={<CardLink>Manage</CardLink>}>
            <List>
              {[['GTBank ••4821', 'Current · synced 5m ago', '₦52.1M', 12], ['Access ••0937', 'Payroll · synced 1h ago', '₦21.8M', 0], ['Zenith ••5520', 'USD · $8,140', '₦9.9M', 3], ['Petty cash', 'Cash', '₦2.6M', 0]].map(([n, m, v, u]) => (
                <ListItem key={n as string} leading={<IconBadge icon={<BankIcon />} tone={u ? 'amber' : 'brand'} />} title={n} subtitle={m} trailing={v as string} trailingMeta={u ? <span className="text-amber-ink">{u} to reconcile</span> : 'Reconciled'} />
              ))}
            </List>
          </Card>
        </Grid>
        <Grid cols="3">
          <Card title="Expenses" caption="October, by category">
            <BreakdownBar legend="stacked" segments={[{ label: 'Payroll', value: 19.9, color: 'chart-1', display: '₦19.9M' }, { label: 'Rent & utilities', value: 6.2, color: 'chart-2', display: '₦6.2M' }, { label: 'Software', value: 4.8, color: 'chart-3', display: '₦4.8M' }, { label: 'Other', value: 6.7, color: 'chart-4', display: '₦6.7M' }]} />
          </Card>
          <Card title="Budget" caption="Q4 spend against budget">
            <div className="flex flex-col gap-3">
              <ProgressBar label="Operations" meta="₦18.2M of ₦25M" value={18.2} max={25} />
              <ProgressBar label="Marketing" meta="₦7.9M of ₦8M" value={7.9} max={8} tone="amber" />
              <ProgressBar label="Travel" meta="₦3.4M of ₦3M" value={3} max={3} tone="rose" />
            </div>
          </Card>
          <Card title="Needs attention" actions={<CardLink>View all</CardLink>}>
            <List>
              <ListItem leading={<IconBadge icon={<RefreshIcon />} />} title="15 bank lines to match" subtitle="GTBank, Zenith" trailing={<StatusPill kind="warning">Pending</StatusPill>} />
              <ListItem leading={<IconBadge icon={<ReceiptIcon />} />} title="VAT return due" subtitle="21 Nov · ₦3.1M" trailing={<StatusPill kind="danger">Due soon</StatusPill>} />
              <ListItem leading={<IconBadge icon={<WalletIcon />} />} title="6 bills to approve" subtitle="₦4.4M" trailing={<StatusPill kind="info">Review</StatusPill>} />
            </List>
          </Card>
        </Grid>
      </Page>
    </Screen>
  );
}

interface Line { date: string; desc: string; amount: string; dir: 'in' | 'out' }
interface Match { bank: Line; book?: Line & { ref: string }; kind: 'exact' | 'partial' | 'none' }
const matches: Match[] = [
  { bank: { date: '22 Oct', desc: 'TRF/Coral Health/INV0431', amount: '₦2,400,000', dir: 'in' }, book: { date: '22 Oct', desc: 'Payment · Coral Health', ref: 'INV-0431', amount: '₦2,400,000', dir: 'in' }, kind: 'exact' },
  { bank: { date: '21 Oct', desc: 'POS/MTN NIGERIA', amount: '₦45,000', dir: 'out' }, book: { date: '20 Oct', desc: 'Bill · MTN data plan', ref: 'BILL-0211', amount: '₦45,000', dir: 'out' }, kind: 'exact' },
  { bank: { date: '20 Oct', desc: 'TRF/Bluechip Foods', amount: '₦500,000', dir: 'in' }, book: { date: '8 Oct', desc: 'Invoice · Bluechip Foods', ref: 'INV-0429', amount: '₦915,000', dir: 'in' }, kind: 'partial' },
  { bank: { date: '19 Oct', desc: 'SMS ALERT CHARGES', amount: '₦1,200', dir: 'out' }, kind: 'none' },
];

function LineBox({ l, refId, muted }: { l: Line; refId?: string; muted?: boolean }) {
  return (
    <div className={cx('flex min-w-0 flex-1 items-center gap-3 rounded-lg border px-3 py-2', muted ? 'border-line-subtle bg-surface-page' : 'border-line bg-surface')}>
      <span className="w-12 shrink-0 text-caption text-fg-muted">{l.date}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-table font-medium text-fg">{l.desc}</p>
        {refId && <p className="text-caption text-brand">{refId}</p>}
      </div>
      <span className={cx('shrink-0 text-table font-semibold tabular-nums', l.dir === 'in' ? 'text-green-ink' : 'text-fg')}>{l.dir === 'in' ? '+' : '−'}{l.amount}</span>
    </div>
  );
}

function BankReconciliation() {
  const [tab, setTab] = useState('match');
  return (
    <Screen page="accounting/bank-reconciliation" crumbs={[{ label: 'Accounts' }, { label: 'Bank reconciliation' }]}>
      <Page entrance="accounting/bank-reconciliation">
        <PageHeader title="Bank reconciliation" description="GTBank ••4821 · statement to 22 Oct 2024" actions={<><Button variant="secondary" leadingIcon={<RefreshIcon />}>Sync bank</Button><Button>Finish reconciliation</Button></>} />
        <TableCard
          summary={<SummaryStrip segments={[{ label: 'Statement balance', value: '₦52,104,300', context: 'GTBank, 22 Oct' }, { label: 'Balance in books', value: '₦51,659,100', context: 'Ledger 1010' }, { label: 'Difference', value: '₦445,200', context: '12 lines unmatched', tone: 'amber' }, { label: 'Matched this month', value: '184', context: 'of 196 lines' }]} breakdown={[{ label: 'Matched', value: 184, color: 'green' }, { label: 'Suggested', value: 8, color: 'chart-2' }, { label: 'No match', value: 4, color: 'amber' }]} />}
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'match', label: 'To match' }, { id: 'matched', label: 'Matched' }, { id: 'excluded', label: 'Excluded' }]} />}
          toolbar={<TableToolbar start={<><SearchInput placeholder="Search transactions" /><FilterChip label="Direction" /><FilterChip label="Date" /></>} />}
        >
          <div className="flex flex-col gap-2 px-3.5 pb-3.5">
            <div className="hidden grid-cols-[1fr_auto_1fr] gap-3 px-1 text-caption font-medium text-fg-muted md:grid">
              <span>Bank statement</span><span className="w-col-sm text-center">Match</span><span>In your books</span>
            </div>
            {matches.map((m, i) => (
              // Phones: bank line, then the book line, then the match status and button underneath.
              <div key={i} className="grid grid-cols-1 items-center gap-2 max-md:rounded-xl max-md:border max-md:border-line-subtle max-md:p-2 md:grid-cols-[1fr_auto_1fr] md:gap-3">
                <LineBox l={m.bank} />
                <div className="flex w-col-sm flex-col items-center gap-1 max-md:order-last max-md:w-auto max-md:flex-row max-md:justify-between max-md:px-1">
                  {m.kind === 'exact' && <StatusPill kind="success">Exact match</StatusPill>}
                  {m.kind === 'partial' && <StatusPill kind="warning">Partial</StatusPill>}
                  {m.kind !== 'none' && <Button size="sm" variant={m.kind === 'exact' ? 'primary' : 'secondary'} leadingIcon={<LinkIcon />}>Match</Button>}
                  {m.kind === 'none' && <StatusPill kind="neutral">No match</StatusPill>}
                </div>
                {m.book ? (
                  <LineBox l={m.book} refId={m.book.ref} muted />
                ) : (
                  <div className="flex items-center justify-between rounded-lg border border-dashed border-line-strong px-3 py-2">
                    <span className="text-table text-fg-muted">No match found</span>
                    <Button size="sm" variant="tertiary" leadingIcon={<PlusIcon />}>Create entry</Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </TableCard>
      </Page>
    </Screen>
  );
}

export const Overview: Story = { render: () => <AccountsOverview /> };
export const BankReconciliationStory: Story = { name: 'Bank reconciliation', render: () => <BankReconciliation /> };

// The same screens on a phone (390px). UI Rules › Phones.
export const OverviewPhone: Story = { ...Overview, name: 'Overview · phone', parameters: { ...Overview.parameters, ...onPhone } };
export const BankReconciliationStoryPhone: Story = { ...BankReconciliationStory, name: 'Bank reconciliation · phone', parameters: { ...BankReconciliationStory.parameters, ...onPhone } };
