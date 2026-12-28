import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Card } from '../components/Card/Card';
import { StatCard } from '../components/StatCard/StatCard';
import { Button } from '../components/Button/Button';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { Table } from '../components/Table/Table';
import { List, ListItem } from '../components/ListItem/ListItem';
import { StatusPill } from '../components/StatusPill/StatusPill';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { Callout } from '../components/Callout/Callout';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import {
  BanknoteIcon, ColumnsIcon, ExportIcon, ImportIcon, LockIcon, PlusIcon, ReceiptIcon, RefreshIcon, SearchIcon, UsersIcon, WalletIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Empty & error states', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

/*
 * Empty and error states on real screens. EmptyState has three kinds: empty (nothing yet / no
 * results), error (couldn't load, with Try again) and done (nothing left to do). A failure stays
 * as small as it can: one card, then the list, and only then the page. A connection problem with
 * data still on screen is a Callout above it, not an error in place of it.
 */

const none = [] as Record<string, string>[];
const cols = (h: string[]) => h.map((x) => ({ key: x, header: x }));
const exportBtns = <><Button size="sm" variant="secondary" leadingIcon={<ColumnsIcon />}>Columns</Button><Button size="sm" variant="secondary" leadingIcon={<ExportIcon />}>Download</Button></>;

export const NothingYet: Story = {
  name: 'Invoices · nothing yet',
  render: () => (
    <Screen page="sales/invoices" crumbs={[{ label: 'Sales' }, { label: 'Invoices' }]}>
      <Page>
      <PageHeader title="Invoices" description="Bill customers and track what they owe" actions={<Button leadingIcon={<PlusIcon />}>New invoice</Button>} />
      <TableCard tabs={<Tabs value="all" items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'overdue', label: 'Overdue' }, { id: 'paid', label: 'Paid' }]} />}>
        <EmptyState
          icon={<ReceiptIcon />}
          title="No invoices yet"
          description="Create your first invoice, or bring in the ones you already have from a spreadsheet."
          action={<><Button leadingIcon={<PlusIcon />}>New invoice</Button><Button variant="secondary" leadingIcon={<ImportIcon />}>Import invoices</Button></>}
        />
      </TableCard>
      </Page>
    </Screen>
  ),
};

export const NoResults: Story = {
  name: 'Invoices · no results',
  render: () => (
    <Screen page="sales/invoices" crumbs={[{ label: 'Sales' }, { label: 'Invoices' }]}>
      <Page>
      <PageHeader title="Invoices" description="Bill customers and track what they owe" actions={<Button leadingIcon={<PlusIcon />}>New invoice</Button>} />
      <TableCard
        tabs={<Tabs value="overdue" items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'overdue', label: 'Overdue' }, { id: 'paid', label: 'Paid' }]} />}
        toolbar={<TableToolbar start={<><SearchInput placeholder="Search invoices" defaultValue="Zenith" /><FilterChip label="Customer" value="Zenith Logistics" onClear={() => {}} /></>} end={exportBtns} />}
      >
        <Table
          columns={cols(['Invoice', 'Customer', 'Date', 'Due', 'Amount', 'Status'])}
          rows={none}
          rowKey={() => ''}
          empty={<EmptyState icon={<SearchIcon />} title="No overdue invoices match “Zenith”" description="Try another name or invoice number, or look in All." action={<><Button variant="tertiary">Clear search and filters</Button><Button variant="tertiary">Search all invoices</Button></>} />}
        />
      </TableCard>
      </Page>
    </Screen>
  ),
};

export const CardFailed: Story = {
  name: 'Payroll dashboard · one card failed',
  render: () => (
    <Screen page="human-resources/payroll-management/dashboard" crumbs={[{ label: 'Payroll' }, { label: 'Dashboard' }]}>
      <Page>
      <PageHeader title="Payroll" description="October 2024 · 248 employees" />
      <Grid cols="4">
        <StatCard icon={<WalletIcon />} label="Net pay · Oct" value="₦15.2M" trend={{ value: '4.2%', direction: 'up', label: 'vs Sep' }} spark={[13.1, 13.6, 14.0, 14.2, 14.6, 15.2]} />
        <StatCard icon={<ReceiptIcon />} tone="violet" label="PAYE tax · Oct" value="₦2.8M" trend={{ value: '1.1%', direction: 'up', good: 'down', label: 'vs Sep' }} />
        <StatCard icon={<UsersIcon />} tone="sky" label="Employees paid" value="242" context="September · October pending" />
        <StatCard icon={<BanknoteIcon />} tone="green" label="Pension remitted" value="₦1.9M" trend={{ value: '2.0%', direction: 'up', label: 'vs Sep' }} />
      </Grid>
      <Grid cols="main-side">
        <Card title="Payroll cost" caption="Last 6 months · ₦, millions">
          <EmptyState
            kind="error"
            size="sm"
            className="min-h-64"
            title="Couldn’t load payroll cost"
            description="The rest of the page is fine. Your data is safe."
            action={<Button size="sm" variant="secondary" leadingIcon={<RefreshIcon />}>Try again</Button>}
          />
        </Card>
        <Card title="Upcoming" caption="Next 14 days">
          <List>
            <ListItem leading={<IconBadge icon={<WalletIcon />} />} title="October pay run" subtitle="Pays 28 Oct · ₦15.2M" trailing={<StatusPill kind="warning">In review</StatusPill>} />
            <ListItem leading={<IconBadge icon={<ReceiptIcon />} />} title="PAYE remittance" subtitle="Due 10 Nov · ₦2.8M" trailing={<StatusPill kind="neutral">Not started</StatusPill>} />
            <ListItem leading={<IconBadge icon={<BanknoteIcon />} />} title="Pension remittance" subtitle="Due 14 Nov · ₦1.9M" trailing={<StatusPill kind="neutral">Not started</StatusPill>} />
          </List>
        </Card>
      </Grid>
      </Page>
    </Screen>
  ),
};

export const PageFailed: Story = {
  name: 'Employees · couldn’t load',
  render: () => (
    <Screen page="human-resources/employee-records" crumbs={[{ label: 'HR' }, { label: 'Employees' }]}>
      <Page>
      <PageHeader title="Employees" description="People across your company" actions={<Button leadingIcon={<PlusIcon />}>Add employee</Button>} />
      <TableCard tabs={<Tabs value="all" items={[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'leave', label: 'On leave' }, { id: 'inactive', label: 'Inactive' }]} />}>
        <EmptyState
          kind="error"
          title="We couldn’t load employees"
          description="Check your internet connection and try again. If it keeps happening, contact support."
          action={<><Button leadingIcon={<RefreshIcon />}>Try again</Button><Button variant="secondary">Contact support</Button></>}
          footnote="Reference 7F3K-21Q · 18 Dec 2026, 09:42"
        />
      </TableCard>
      </Page>
    </Screen>
  ),
};

export const ConnectionLost: Story = {
  name: 'Bank reconciliation · bank disconnected, all matched',
  render: () => (
    <Screen page="accounting/bank-reconciliation" crumbs={[{ label: 'Accounts' }, { label: 'Bank reconciliation' }]}>
      <Page>
      <PageHeader title="Bank reconciliation" description="GTBank Current ••4821" />
      <Callout kind="danger" title="Your GTBank connection has expired" action={<Button size="sm">Reconnect GTBank</Button>}>
        You’re seeing transactions up to 12 Dec. Reconnect to bring in the rest; it takes about a minute.
      </Callout>
      <TableCard
        summary={<SummaryStrip segments={[{ label: 'Bank balance · 12 Dec', value: '₦8,412,300' }, { label: 'Book balance', value: '₦8,412,300' }, { label: 'Difference', value: '₦0' }]} />}
        tabs={<Tabs value="open" items={[{ id: 'open', label: 'To match' }, { id: 'matched', label: 'Matched' }, { id: 'excluded', label: 'Excluded' }]} />}
      >
        <EmptyState
          kind="done"
          title="Everything up to 12 Dec is matched"
          description="New bank lines will show here once GTBank is reconnected."
          action={<Button variant="secondary">View matched lines</Button>}
        />
      </TableCard>
      </Page>
    </Screen>
  ),
};

export const NoAccess: Story = {
  name: 'Payroll · no access',
  render: () => (
    <Screen page="human-resources/payroll-management/payroll-runs" crumbs={[{ label: 'Payroll' }, { label: 'Payroll runs' }]}>
      <Page>
      <PageHeader title="Payroll runs" />
      <Card>
        <EmptyState
          icon={<LockIcon />}
          className="py-16"
          title="You don’t have access to payroll"
          description="Pay details are only visible to people with the Payroll role. Ask an admin to add it to your account."
          action={<><Button>Request access</Button><Button variant="secondary">Go to Home</Button></>}
          footnote="Admins: Kunle Bello, Chioma Eze"
        />
      </Card>
      </Page>
    </Screen>
  ),
};

export const NothingYetPhone: Story = { ...NothingYet, name: `${NothingYet.name} · phone`, parameters: onPhone };
export const NoResultsPhone: Story = { ...NoResults, name: `${NoResults.name} · phone`, parameters: onPhone };
export const CardFailedPhone: Story = { ...CardFailed, name: `${CardFailed.name} · phone`, parameters: onPhone };
export const PageFailedPhone: Story = { ...PageFailed, name: `${PageFailed.name} · phone`, parameters: onPhone };
export const ConnectionLostPhone: Story = { ...ConnectionLost, name: `${ConnectionLost.name} · phone`, parameters: onPhone };
export const NoAccessPhone: Story = { ...NoAccess, name: `${NoAccess.name} · phone`, parameters: onPhone };
