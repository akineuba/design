import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { View, NotInSample, crumbsFor, useFlash, useBusy, useReplayEntrances, SkeletonDashboard, SkeletonList } from './flow';
import { Grid, Stack } from '../components/Grid/Grid';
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
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { ActivityTimeline, ProgressTimeline, type ActivityEvent } from '../components/Timeline/Timeline';
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { SidePanel, PanelSection, PanelTiles } from '../components/SidePanel/SidePanel';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { Callout } from '../components/Callout/Callout';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../components/Modal/Modal';
import { Textarea } from '../components/Input/Input';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { Switch } from '../components/Switch/Switch';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { CopyIcon, DownloadIcon, EditIcon, EyeIcon, PlusIcon, TickCircleIcon, TrashIcon, UsersIcon, WalletIcon, ReceiptIcon, BanknoteIcon, SendIcon, SearchIcon, BlockIcon, RepeatIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/Payroll', parameters: { layout: 'fullscreen' } };
export default meta;

/*
 * One interactive screen for Payroll. Ada Okafor is the finance approver; it's 24 October 2024 and
 * October's pay run is waiting for her. Dashboard and Pay runs are real pages (menu or links). Open
 * a run to review it, then approve or reject it, pay it, submit drafts, start a new pay run,
 * duplicate or delete one, or approve several at once. The dashboard follows what you do.
 */

const DASHBOARD = 'human-resources/payroll-management/dashboard';
const RUNS = 'human-resources/payroll-management/payroll-runs';
const COVERED = [DASHBOARD, RUNS];

type RunStatus = 'draft' | 'review' | 'approval' | 'approved' | 'paid' | 'rejected';
const runStatus: Record<RunStatus, [StatusKind, string]> = {
  draft: ['neutral', 'Draft'], review: ['info', 'In review'], approval: ['warning', 'Awaiting approval'], approved: ['success', 'Ready to pay'], paid: ['success', 'Paid'], rejected: ['danger', 'Rejected'],
};
interface Run { id: string; name: string; period: string; employees: number; gross: number; net: number; status: RunStatus; by: string; pays: string; note?: string }
const initialRuns: Run[] = [
  { id: 'PR-2024-10', name: 'October 2024', period: '1–31 Oct', employees: 248, gross: 19.9, net: 15.2, status: 'approval', by: 'Ada Okafor', pays: '28 Oct' },
  { id: 'PR-2024-B3', name: 'Q3 bonus', period: '1 Jul–30 Sep', employees: 32, gross: 4.1, net: 3.2, status: 'review', by: 'Kunle Bello', pays: '31 Oct' },
  { id: 'PR-2024-09', name: 'September 2024', period: '1–30 Sep', employees: 242, gross: 19.1, net: 14.6, status: 'paid', by: 'Ada Okafor', pays: '27 Sep' },
  { id: 'PR-2024-08', name: 'August 2024', period: '1–31 Aug', employees: 240, gross: 17.2, net: 13.1, status: 'paid', by: 'Ada Okafor', pays: '28 Aug' },
  { id: 'PR-2024-07', name: 'July 2024', period: '1–31 Jul', employees: 236, gross: 16.3, net: 12.4, status: 'paid', by: 'Kunle Bello', pays: '26 Jul' },
  { id: 'PR-2024-OT', name: 'Overtime adjustment', period: '1–30 Jun', employees: 18, gross: 0.6, net: 0.5, status: 'rejected', by: 'Kunle Bello', pays: '—', note: 'Overtime for 4 people wasn’t approved by their managers.' },
  { id: 'PR-2024-06', name: 'June 2024', period: '1–30 Jun', employees: 231, gross: 15.8, net: 12.0, status: 'paid', by: 'Ada Okafor', pays: '28 Jun' },
];
const m = (n: number) => `₦${n.toFixed(1)}M`;

type Confirm = { kind: 'pay' | 'delete'; id: string } | null;

function PayrollApp({ start = DASHBOARD }: { start?: string }) {
  useReplayEntrances();
  const toast = useToast();
  const [view, setView] = useState(start);
  const [runs, setRuns] = useState(initialRuns);
  const [open, setOpen] = useState<string | null>(null);
  const [tab, setTab] = useState('all');
  const [creating, setCreating] = useState(false);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [flash, flashRuns] = useFlash();
  const [busy, run] = useBusy();

  const go = (id: string) => { setOpen(null); setView(id); };
  const openRun = (id: string) => { setView(RUNS); setOpen(id); };
  const patch = (id: string, p: Partial<Run>) => setRuns((l) => l.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const log = (e: ActivityEvent) => setEvents((l) => [e, ...l]);
  const name = (id: string) => runs.find((r) => r.id === id)?.name ?? id;

  const approve = (ids: string[]) => {
    ids.forEach((id) => patch(id, { status: 'approved' }));
    flashRuns(...ids);
    ids.forEach((id) => log({ icon: <TickCircleIcon />, tone: 'green', title: `${name(id)} approved`, meta: 'By Ada Okafor', time: 'Just now' }));
    toast({ title: ids.length === 1 ? `${name(ids[0])} approved` : `${ids.length} pay runs approved`, description: 'Ready to pay', action: ids.length === 1 ? { label: 'Pay now', onClick: () => { openRun(ids[0]); setConfirm({ kind: 'pay', id: ids[0] }); } } : undefined });
  };
  const advance = (id: string, to: RunStatus, title: string, icon = <SendIcon />) => {
    patch(id, { status: to, note: to === 'draft' ? undefined : runs.find((r) => r.id === id)?.note });
    flashRuns(id);
    log({ icon, title: `${name(id)}: ${title.toLowerCase()}`, meta: 'By Ada Okafor', time: 'Just now' });
    toast({ title: `${name(id)}: ${title.toLowerCase()}` });
  };
  const nextId = (prefix: string) => {
    let n = 1;
    while (runs.some((r) => r.id === `${prefix}${n}`)) n += 1;
    return `${prefix}${n}`;
  };
  const create = (r: Omit<Run, 'id' | 'status' | 'by'>) => {
    const id = r.name.startsWith('November') && !runs.some((x) => x.id === 'PR-2024-11') ? 'PR-2024-11' : nextId('PR-2024-X');
    setRuns((l) => [{ ...r, id, status: 'draft', by: 'Ada Okafor' }, ...l]);
    setCreating(false);
    setTab('all');
    go(RUNS);
    flashRuns(id);
    log({ icon: <PlusIcon />, title: `${r.name} pay run created`, meta: `${r.employees} employees`, time: 'Just now' });
    toast({ title: `${r.name} pay run created`, description: 'Saved as a draft', action: { label: 'Open', onClick: () => openRun(id) } });
  };
  const duplicate = (id: string) => {
    const r = runs.find((x) => x.id === id)!;
    const nid = nextId('PR-2024-C');
    setRuns((l) => [{ ...r, id: nid, name: `${r.name} (copy)`, status: 'draft', by: 'Ada Okafor', pays: '—', note: undefined }, ...l]);
    setTab('all');
    flashRuns(nid);
    toast({ title: `Duplicated ${r.name}`, description: 'Saved as a draft' });
  };

  const current = runs.find((r) => r.id === open);
  const october = runs.find((r) => r.id === 'PR-2024-10')!;
  return (
    <Screen page={view} crumbs={crumbsFor(view)} onNavigate={go} search="Search payroll">
      {view === DASHBOARD && (
        <Dashboard
          first={start === DASHBOARD} october={october} runs={runs} events={events}
          onOpen={openRun} onRuns={(t) => { setTab(t ?? 'all'); go(RUNS); }} onNew={() => setCreating(true)}
          onPay={() => setConfirm({ kind: 'pay', id: 'PR-2024-10' })}
          onRemit={(what) => toast({ title: `${what} scheduled`, description: 'From GTBank ••4821 on the due date' })}
        />
      )}
      {view === RUNS && (
        <Runs
          first={start === RUNS} rows={runs} tab={tab} setTab={setTab} flash={flash} active={open ?? undefined}
          onOpen={setOpen} onNew={() => setCreating(true)} onApprove={approve} onDuplicate={duplicate}
          onDelete={(id) => setConfirm({ kind: 'delete', id })}
          onExport={(n) => toast({ title: 'Download ready', description: `${n} pay runs · CSV` })}
        />
      )}
      {!COVERED.includes(view) && <NotInSample id={view} covered={COVERED} onGo={go} />}

      <SidePanel
        open={!!current}
        onClose={() => setOpen(null)}
        status={current && <StatusPill kind={runStatus[current.status][0]}>{runStatus[current.status][1]}</StatusPill>}
        title={current?.name ?? ''}
        meta={current ? `${current.id} · ${current.period}${current.pays !== '—' ? ` · Pays ${current.pays}` : ''}` : ''}
        footerStart={current?.status === 'draft' ? <Button variant="destructive" leadingIcon={<TrashIcon />} onClick={() => setConfirm({ kind: 'delete', id: current.id })}>Delete</Button> : undefined}
        footer={current && (
          <>
            {current.status === 'approval' && <><Button variant="destructive" onClick={() => setRejecting(current.id)}>Reject</Button><Button leadingIcon={<TickCircleIcon />} loading={busy === 'approve'} onClick={() => run('approve', () => approve([current.id]))}>Approve pay run</Button></>}
            {current.status === 'review' && <Button leadingIcon={<SendIcon />} loading={busy === 'send'} onClick={() => run('send', () => advance(current.id, 'approval', 'Sent for approval'))}>Send for approval</Button>}
            {current.status === 'draft' && <Button leadingIcon={<SendIcon />} loading={busy === 'submit'} onClick={() => run('submit', () => advance(current.id, 'review', 'Submitted for review'))}>Submit for review</Button>}
            {current.status === 'approved' && <Button leadingIcon={<WalletIcon />} onClick={() => setConfirm({ kind: 'pay', id: current.id })}>Pay now</Button>}
            {current.status === 'rejected' && <Button leadingIcon={<RepeatIcon />} onClick={() => advance(current.id, 'draft', 'Reopened as a draft', <EditIcon />)}>Reopen as draft</Button>}
            {current.status === 'paid' && <Button variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Payslips ready', description: `${current.employees} payslips · ZIP` })}>Download payslips</Button>}
          </>
        )}
      >
        {current && <RunDetails key={current.id} r={current} onFix={() => toast({ kind: 'info', title: 'Bank details requested', description: '3 employees were emailed a link to add them.' })} />}
      </SidePanel>

      <NewRunPanel open={creating} onClose={() => setCreating(false)} onCreate={create} taken={runs.map((r) => r.name)} />

      <RejectModal
        run={runs.find((r) => r.id === rejecting)}
        onClose={() => setRejecting(null)}
        onReject={(reason) => {
          const id = rejecting!;
          patch(id, { status: 'rejected', note: reason });
          flashRuns(id);
          log({ icon: <BlockIcon />, tone: 'rose', title: `${name(id)} rejected`, meta: reason, time: 'Just now' });
          toast({ title: `${name(id)} rejected`, description: `Sent back to ${runs.find((r) => r.id === id)?.by}` });
          setRejecting(null);
        }}
      />
      <ConfirmDialog
        open={confirm?.kind === 'pay'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          const r = runs.find((x) => x.id === confirm?.id)!;
          setConfirm(null);
          patch(r.id, { status: 'paid', pays: r.pays === '—' ? '24 Oct' : r.pays });
          flashRuns(r.id);
          log({ icon: <WalletIcon />, tone: 'green', title: `${r.name} paid`, meta: `${m(r.net)} to ${r.employees} employees`, time: 'Just now' });
          toast({ title: `${r.name} paid`, description: `${m(r.net)} to ${r.employees} employees · payslips sent` });
        }}
        title={`Pay ${runs.find((x) => x.id === confirm?.id)?.name ?? ''}?`}
        description={(() => { const r = runs.find((x) => x.id === confirm?.id); return r ? `${m(r.net)} goes to ${r.employees} employees from GTBank ••4821, and payslips are emailed. You can’t undo a payment.` : ''; })()}
        confirmLabel="Pay now"
      />
      <ConfirmDialog
        open={confirm?.kind === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          const r = runs.find((x) => x.id === confirm?.id)!;
          setConfirm(null);
          setOpen(null);
          setRuns((l) => l.filter((x) => x.id !== r.id));
          toast({ title: `${r.name} deleted`, action: { label: 'Undo', onClick: () => { setRuns((l) => [r, ...l]); flashRuns(r.id); } } });
        }}
        tone="danger"
        title={`Delete ${runs.find((x) => x.id === confirm?.id)?.name ?? ''}?`}
        description="It’s a draft, so nobody has been paid. Salary changes it picked up stay on the employees."
        confirmLabel="Delete pay run"
        cancelLabel="Keep"
      />
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Dashboard
 * ---------------------------------------------------------------------------------------------- */

const months6 = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const months12 = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', ...months6];
const cost = {
  '6m': { cats: months6, net: [11, 12, 12.4, 13.1, 14.6, 15.2], tax: [2.1, 2.3, 2.4, 2.6, 2.7, 2.8], pen: [1.4, 1.5, 1.6, 1.7, 1.8, 1.9] },
  '12m': { cats: months12, net: [9.2, 10.8, 9.6, 9.9, 10.2, 10.6, 11, 12, 12.4, 13.1, 14.6, 15.2], tax: [1.8, 2.2, 1.9, 1.9, 2, 2, 2.1, 2.3, 2.4, 2.6, 2.7, 2.8], pen: [1.1, 1.2, 1.2, 1.2, 1.3, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9] },
};

function Dashboard({ first, october: o, runs, events, onOpen, onRuns, onNew, onPay, onRemit }: {
  first: boolean; october: Run; runs: Run[]; events: ActivityEvent[]; onOpen: (id: string) => void; onRuns: (tab?: string) => void; onNew: () => void; onPay: () => void; onRemit: (what: string) => void;
}) {
  const [period, setPeriod] = useState<'6m' | '12m'>('6m');
  const c = cost[period];
  const bonus = runs.find((r) => r.id === 'PR-2024-B3');
  const highlight = {
    approval: { caption: `${o.employees} employees · awaiting your approval`, action: <Button variant="inverse" size="sm" onClick={() => onOpen(o.id)}>Review pay run</Button> },
    approved: { caption: `${o.employees} employees · approved, ready to pay`, action: <Button variant="inverse" size="sm" onClick={onPay}>Pay now</Button> },
    paid: { caption: `Paid to ${o.employees} employees · payslips sent`, action: <Button variant="inverse" size="sm" onClick={() => onOpen(o.id)}>View pay run</Button> },
    rejected: { caption: 'Rejected · back with the preparer', action: <Button variant="inverse" size="sm" onClick={() => onOpen(o.id)}>View pay run</Button> },
  }[o.status as 'approval' | 'approved' | 'paid' | 'rejected'] ?? { caption: `${o.employees} employees`, action: <Button variant="inverse" size="sm" onClick={() => onOpen(o.id)}>Open pay run</Button> };
  return (
    <View id={DASHBOARD} skeleton={first ? undefined : <SkeletonDashboard />}>
      <PageHeader
        title="Payroll"
        description="October 2024 · 248 employees on payroll"
        actions={<><Button variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => onRemit('Payroll summary download')}>Download</Button><Button leadingIcon={<PlusIcon />} onClick={onNew}>New pay run</Button></>}
      />
      <Grid cols="4">
        <StatCard icon={<WalletIcon />} label="Net pay · Oct" value="₦15.2M" trend={{ value: '4.2%', direction: 'up', label: 'vs Sep' }} spark={cost['6m'].net} onClick={() => onOpen(o.id)} />
        <StatCard icon={<ReceiptIcon />} tone="violet" label="PAYE tax · Oct" value="₦2.8M" trend={{ value: '1.1%', direction: 'up', good: 'down', label: 'vs Sep' }} onClick={() => onOpen(o.id)} />
        <StatCard icon={<UsersIcon />} tone="sky" label="Employees paid" value={o.status === 'paid' ? '248' : '242'} context={o.status === 'paid' ? 'October paid' : 'September · October pending'} onClick={() => onRuns('paid')} />
        <StatCard icon={<BanknoteIcon />} tone="green" label="Pension remitted" value="₦1.9M" trend={{ value: '2.0%', direction: 'up', label: 'vs Sep' }} />
      </Grid>
      <Grid cols="2-1">
        <Card title="Payroll cost" caption="Net pay, tax and pension, ₦ millions" actions={<Select size="sm" value={period} onChange={(v) => setPeriod(v as '6m' | '12m')} options={[{ value: '6m', label: 'Last 6 months' }, { value: '12m', label: 'Last 12 months' }]} />}>
          <BarChart
            key={period}
            categories={c.cats}
            highlight={c.cats.length - 1}
            height="lg"
            format={(v) => `${v}M`}
            series={[{ name: 'Net pay', color: 'chart-1', values: c.net }, { name: 'PAYE tax', color: 'chart-2', values: c.tax }, { name: 'Pension', color: 'chart-3', values: c.pen }]}
          />
          <Legend className="mt-auto pt-3" items={[{ label: 'Net pay', color: 'chart-1' }, { label: 'PAYE tax', color: 'chart-2' }, { label: 'Pension', color: 'chart-3' }]} />
        </Card>
        <Stack>
          <HighlightCard key={o.status} eyebrow={o.status === 'paid' ? 'October pay run · paid 28 Oct' : 'Next pay run · 28 Oct'} value="₦15.2M" caption={highlight.caption} action={highlight.action} />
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
        <Card title="Upcoming" caption="Next 14 days" actions={<CardLink onClick={() => onRuns('all')}>View all</CardLink>}>
          <List>
            <ListItem onClick={() => onRemit('PAYE remittance')} leading={<IconBadge icon={<ReceiptIcon />} />} title="PAYE remittance" subtitle="Due 10 Nov · ₦2.8M" trailing={<StatusPill kind="warning">Due soon</StatusPill>} />
            <ListItem onClick={() => onRemit('Pension remittance')} leading={<IconBadge icon={<BanknoteIcon />} />} title="Pension remittance" subtitle="Due 14 Nov · ₦1.9M" trailing={<StatusPill kind="neutral">Scheduled</StatusPill>} />
            {bonus && <ListItem onClick={() => onOpen(bonus.id)} leading={<IconBadge icon={<WalletIcon />} />} title="Q3 bonus run" subtitle={`${bonus.employees} employees · pays ${bonus.pays}`} trailing={<StatusPill kind={runStatus[bonus.status][0]}>{runStatus[bonus.status][1]}</StatusPill>} />}
          </List>
        </Card>
        <Card title="Recent activity" actions={<CardLink onClick={() => onRuns('all')}>View all</CardLink>}>
          <ActivityTimeline
            events={([
              ...events.slice(0, 3),
              { icon: <TickCircleIcon />, tone: 'green', title: 'September run paid', meta: '₦14.6M to 242 employees', time: '28 Sep' },
              { icon: <EditIcon />, title: 'Salary updated: Tobi Adeyemi', meta: 'By Ada Okafor', time: '2 Oct' },
              { icon: <PlusIcon />, title: '6 employees added', meta: 'Engineering, Sales', time: '4 Oct' },
            ] as ActivityEvent[]).slice(0, 4)}
          />
        </Card>
      </Grid>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Pay runs
 * ---------------------------------------------------------------------------------------------- */

const tabs: Record<string, (r: Run) => boolean> = {
  all: () => true, draft: (r) => r.status === 'draft' || r.status === 'rejected', review: (r) => r.status === 'review', approval: (r) => r.status === 'approval', ready: (r) => r.status === 'approved', paid: (r) => r.status === 'paid',
};

function Runs({ first, rows, tab, setTab, flash, active, onOpen, onNew, onApprove, onDuplicate, onDelete, onExport }: {
  first: boolean; rows: Run[]; tab: string; setTab: (t: string) => void; flash: string[]; active?: string;
  onOpen: (id: string) => void; onNew: () => void; onApprove: (ids: string[]) => void; onDuplicate: (id: string) => void; onDelete: (id: string) => void; onExport: (n: number) => void;
}) {
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const shown = rows.filter(tabs[tab]).filter((r) => !q || `${r.name} ${r.id}`.toLowerCase().includes(q.toLowerCase()));
  const sel = rows.filter((r) => selected.includes(r.id));
  const approvable = sel.filter((r) => r.status === 'approval');
  const sum = (s: RunStatus) => rows.filter((r) => r.status === s);
  const paid = sum('paid');
  const cols: Column<Run>[] = [
    { key: 'name', header: 'Pay run', primary: true, render: (r) => <div><p className="font-medium text-fg">{r.name}</p><p className="text-caption text-fg-muted">{r.id}</p></div> },
    { key: 'period', header: 'Period' },
    { key: 'employees', header: 'Employees', align: 'right' },
    { key: 'gross', header: 'Gross', align: 'right', render: (r) => m(r.gross) },
    { key: 'net', header: 'Net pay', align: 'right', render: (r) => <span className="font-medium text-fg">{m(r.net)}</span> },
    { key: 'by', header: 'Prepared by', render: (r) => <AvatarLabel name={r.by} size="xs" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={runStatus[r.status][0]}>{runStatus[r.status][1]}</StatusPill> },
  ];
  return (
    <View id={RUNS} skeleton={first ? undefined : <SkeletonList headers={['Pay run', 'Period', 'Employees', 'Gross', 'Net pay', 'Prepared by', 'Status']} />}>
      <PageHeader title="Pay runs" description="Prepare, approve and pay salaries" actions={<Button leadingIcon={<PlusIcon />} onClick={onNew}>New pay run</Button>} />
      <TableCard
        summary={
          <SummaryStrip
            segments={[
              { label: 'Paid this year', value: m(132.4 - 52.1 + paid.reduce((s, r) => s + r.net, 0)), context: `${paid.length + 6} pay runs` },
              { label: 'Awaiting approval', value: m(sum('approval').reduce((s, r) => s + r.net, 0)), context: `${sum('approval').length} pay runs`, tone: sum('approval').length ? 'amber' : undefined },
              { label: 'Ready to pay', value: m(sum('approved').reduce((s, r) => s + r.net, 0)), context: `${sum('approved').length} pay runs` },
              { label: 'Rejected', value: m(sum('rejected').reduce((s, r) => s + r.net, 0)), context: sum('rejected').length ? 'Needs changes' : 'None', tone: sum('rejected').length ? 'rose' : undefined },
            ]}
          />
        }
        tabs={<Tabs value={tab} onChange={(t) => { setTab(t); setSelected([]); }} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'review', label: 'In review' }, { id: 'approval', label: 'Awaiting approval' }, { id: 'ready', label: 'Ready to pay' }, { id: 'paid', label: 'Paid' }]} />}
        toolbar={<TableToolbar start={<SearchInput placeholder="Search pay runs" value={q} onChange={(e) => setQ(e.target.value)} />} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => onExport(shown.length)}>Download</Button>} />}
        bulkBar={selected.length ? (
          <BulkBar
            count={selected.length}
            summary={`Net ${m(sel.reduce((s, r) => s + r.net, 0))}`}
            onClear={() => setSelected([])}
            actions={<>
              <Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => { onExport(selected.length); setSelected([]); }}>Download</Button>
              <Button size="sm" leadingIcon={<TickCircleIcon />} disabled={!approvable.length} onClick={() => { onApprove(approvable.map((r) => r.id)); setSelected([]); }}>{approvable.length && approvable.length !== sel.length ? `Approve ${approvable.length}` : 'Approve'}</Button>
            </>}
          />
        ) : undefined}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={rows.length + 7} noun="pay runs" />}
      >
        <Table
          columns={cols}
          rows={shown}
          rowKey={(r) => r.id}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          activeKey={active}
          flashKeys={flash}
          onRowClick={(r) => onOpen(r.id)}
          empty={<EmptyState icon={<SearchIcon />} title="No pay runs here" description="Try another tab or clear the search." />}
          rowActions={(r) => (
            <ActionMenu
              label={`Actions for ${r.id}`}
              items={[
                { label: 'View', icon: <EyeIcon />, onSelect: () => onOpen(r.id) },
                { label: 'Duplicate', icon: <CopyIcon />, onSelect: () => onDuplicate(r.id) },
                ...(r.status === 'draft' ? [{ label: 'Delete', icon: <TrashIcon />, tone: 'danger' as const, onSelect: () => onDelete(r.id) }] : []),
              ]}
            />
          )}
        />
      </TableCard>
    </View>
  );
}

function RunDetails({ r, onFix }: { r: Run; onFix: () => void }) {
  const order: RunStatus[] = ['draft', 'review', 'approval', 'approved', 'paid'];
  const at = r.status === 'rejected' ? 2 : order.indexOf(r.status);
  const step = (i: number) => (at > i ? 'done' : at === i ? 'current' : 'upcoming') as 'done' | 'current' | 'upcoming';
  return (
    <div className="contents animate-fade-in">
      <PanelTiles items={[{ label: 'Gross', value: m(r.gross) }, { label: 'Deductions', value: m(r.gross - r.net) }, { label: 'Net pay', value: m(r.net) }]} />
      {r.status === 'rejected' && r.note && <Callout kind="danger" title="Rejected">{r.note}</Callout>}
      {r.id === 'PR-2024-10' && r.status !== 'paid' && <Callout kind="warning" title="3 employees have no bank details" action={<Button size="sm" variant="tertiary" onClick={onFix}>Ask them</Button>}>They’ll be skipped until their details are added.</Callout>}
      <PanelSection title="Details">
        <DescriptionList items={[{ label: 'Employees', value: String(r.employees) }, { label: 'Pay date', value: r.pays === '—' ? 'Not set' : `${r.pays} 2024` }, { label: 'Bank', value: 'GTBank ••4821' }, { label: 'Prepared by', value: <AvatarLabel name={r.by} size="xs" /> }]} />
      </PanelSection>
      <PanelSection title="Approval">
        <ProgressTimeline
          steps={[
            { title: 'Prepared', meta: `${r.by}${r.status === 'draft' ? ' · draft' : ' · 20 Oct, 10:12'}`, state: r.status === 'draft' ? 'current' : 'done' },
            { title: 'Reviewed by HR', meta: at > 1 ? 'Kunle Bello · 21 Oct, 14:40' : undefined, state: step(1) },
            { title: 'Finance approval', meta: r.status === 'rejected' ? 'Rejected by Ada Okafor' : at === 2 ? 'Waiting for you' : at > 2 ? 'Ada Okafor · today' : undefined, state: r.status === 'rejected' ? 'current' : step(2) },
            { title: 'Paid', meta: r.status === 'paid' ? `${r.pays} 2024` : undefined, state: r.status === 'paid' ? 'done' : step(3) },
          ]}
        />
      </PanelSection>
    </div>
  );
}

function NewRunPanel({ open, onClose, onCreate, taken }: { open: boolean; onClose: () => void; onCreate: (r: Omit<Run, 'id' | 'status' | 'by'>) => void; taken: string[] }) {
  const [type, setType] = useState('monthly');
  const [period, setPeriod] = useState('nov');
  const [date, setDate] = useState<string | undefined>('2024-11-28');
  const [joiners, setJoiners] = useState(true);
  const [busy, run] = useBusy();
  const periods = { nov: ['November 2024', '1–30 Nov'], dec: ['December 2024', '1–31 Dec'] } as const;
  const name = type === 'monthly' ? periods[period as 'nov' | 'dec'][0] : type === 'bonus' ? 'Q4 bonus' : 'Off-cycle payment';
  const employees = type === 'monthly' ? (joiners ? 254 : 248) : type === 'bonus' ? 36 : 4;
  const net = type === 'monthly' ? (joiners ? 15.6 : 15.2) : type === 'bonus' ? 3.6 : 0.4;
  const dup = taken.includes(name);
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      title="New pay run"
      meta="Draft · nothing is paid until it’s approved"
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button leadingIcon={<PlusIcon />} disabled={dup} loading={busy === 'create'} onClick={() => run('create', () => onCreate({ name, period: type === 'monthly' ? periods[period as 'nov' | 'dec'][1] : '1 Oct–31 Dec', employees, gross: +(net * 1.31).toFixed(1), net, pays: date ? new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—' }), 1100)}>Create pay run</Button></>}
    >
      <Select label="Type" value={type} onChange={setType} options={[{ value: 'monthly', label: 'Monthly salary' }, { value: 'bonus', label: 'Bonus' }, { value: 'offcycle', label: 'Off-cycle payment' }]} />
      {type === 'monthly' && <Select label="Pay period" value={period} onChange={setPeriod} options={[{ value: 'nov', label: 'November 2024' }, { value: 'dec', label: 'December 2024' }]} error={dup ? `${name} already has a pay run` : undefined} />}
      <DatePicker label="Pay date" required value={date} onChange={setDate} />
      {type === 'monthly' && <Switch checked={joiners} onChange={setJoiners} label="Include new joiners" description="6 people start before the end of the period. They’re paid pro rata." />}
      <Callout kind="info" title={`${employees} employees · about ${m(net)} net`}>Salaries, additions and deductions are picked up as they are today. You can review every payslip before submitting.</Callout>
    </SidePanel>
  );
}

function RejectModal({ run: r, onClose, onReject }: { run?: Run; onClose: () => void; onReject: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  const [tried, setTried] = useState(false);
  const close = () => { setReason(''); setTried(false); onClose(); };
  return (
    <Modal
      open={!!r}
      onClose={close}
      title={`Reject ${r?.name ?? ''}?`}
      description={`It goes back to ${r?.by ?? 'the preparer'} with your reason. Nobody is paid.`}
      footer={<><Button variant="secondary" onClick={close}>Keep reviewing</Button><Button variant="destructive" onClick={() => { setTried(true); if (reason.trim()) { onReject(reason.trim()); setReason(''); setTried(false); } }}>Reject pay run</Button></>}
    >
      <Textarea label="Reason" required rows={3} placeholder="What needs to change?" value={reason} onChange={(e) => setReason(e.target.value)} error={tried && !reason.trim() ? 'Tell them what to fix' : undefined} />
    </Modal>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Stories
 * ---------------------------------------------------------------------------------------------- */

type Story = StoryObj<{ start: string }>;
const render: Story['render'] = ({ start }) => <ToastProvider><PayrollApp key={start} start={start} /></ToastProvider>;
const argTypes: Story['argTypes'] = {
  start: { name: 'Opens on', control: 'inline-radio', options: [DASHBOARD, RUNS], labels: { [DASHBOARD]: 'Dashboard', [RUNS]: 'Pay runs' } as Record<string, string> },
};

export const Payroll: Story = { name: 'Payroll', args: { start: DASHBOARD }, argTypes, render };
export const PayrollPhone: Story = { ...Payroll, name: 'Payroll · phone', parameters: { ...onPhone } };
