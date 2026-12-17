import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { View, NotInSample, crumbsFor, useFlash, useBusy, useReplayEntrances, SkeletonDashboard, SkeletonList } from './flow';
import { Grid } from '../components/Grid/Grid';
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
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { SidePanel, PanelSection } from '../components/SidePanel/SidePanel';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Callout } from '../components/Callout/Callout';
import { Input, Textarea } from '../components/Input/Input';
import { MoneyInput } from '../components/MoneyInput/MoneyInput';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { cx } from '../utils/cx';
import { ArrowDownRightIcon, ArrowUpRightIcon, BankIcon, LinkIcon, PlusIcon, RefreshIcon, WalletIcon, CoinIcon, ReceiptIcon, BookIcon, TickCircleIcon, BlockIcon, RepeatIcon, SearchIcon, SaveIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/Accounts', parameters: { layout: 'fullscreen' } };
export default meta;

/*
 * One interactive screen for Accounting. 24 October 2024. Overview and Bank Reconciliation are
 * real pages (menu or links). Reconcile GTBank ••4821 for real: match suggested lines, accept a
 * part payment, create an entry for a line with no match, exclude or undo lines, sync the bank for
 * new lines, then finish. Record an expense or a journal from the overview.
 */

const OVERVIEW = 'accounting/overview';
const RECON = 'accounting/bank-reconciliation';
const COVERED = [OVERVIEW, RECON];

const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;

interface Line { date: string; desc: string; amount: number; dir: 'in' | 'out' }
type State = 'open' | 'matched' | 'excluded';
interface Item { id: string; bank: Line; book?: Line & { ref: string }; kind: 'exact' | 'partial' | 'none'; state: State; how?: string }
const initialItems: Item[] = [
  { id: 'b1', bank: { date: '22 Oct', desc: 'TRF/Coral Health/INV0431', amount: 2400000, dir: 'in' }, book: { date: '22 Oct', desc: 'Payment · Coral Health', ref: 'INV-0431', amount: 2400000, dir: 'in' }, kind: 'exact', state: 'open' },
  { id: 'b2', bank: { date: '21 Oct', desc: 'POS/MTN NIGERIA', amount: 45000, dir: 'out' }, book: { date: '20 Oct', desc: 'Bill · MTN data plan', ref: 'BILL-0211', amount: 45000, dir: 'out' }, kind: 'exact', state: 'open' },
  { id: 'b3', bank: { date: '20 Oct', desc: 'TRF/Bluechip Foods', amount: 500000, dir: 'in' }, book: { date: '8 Oct', desc: 'Invoice · Bluechip Foods', ref: 'INV-0429', amount: 915000, dir: 'in' }, kind: 'partial', state: 'open' },
  { id: 'b4', bank: { date: '19 Oct', desc: 'SMS ALERT CHARGES', amount: 1200, dir: 'out' }, kind: 'none', state: 'open' },
  { id: 'b5', bank: { date: '18 Oct', desc: 'COT/ACCOUNT MAINTENANCE', amount: 3500, dir: 'out' }, kind: 'none', state: 'open' },
  { id: 'b6', bank: { date: '17 Oct', desc: 'TRF/IKEJA ELECTRIC', amount: 186000, dir: 'out' }, book: { date: '17 Oct', desc: 'Bill · Electricity, Oct', ref: 'BILL-0207', amount: 186000, dir: 'out' }, kind: 'exact', state: 'open' },
];
const synced: Item[] = [
  { id: 'b7', bank: { date: '23 Oct', desc: 'TRF/Zenith Logistics/INV0427', amount: 1800000, dir: 'in' }, book: { date: '23 Oct', desc: 'Invoice · Zenith Logistics', ref: 'INV-0427', amount: 1800000, dir: 'in' }, kind: 'exact', state: 'open' },
  { id: 'b8', bank: { date: '23 Oct', desc: 'VAT ON CHARGES', amount: 263, dir: 'out' }, kind: 'none', state: 'open' },
];

function AccountsApp({ start = OVERVIEW }: { start?: string }) {
  useReplayEntrances();
  const toast = useToast();
  const [view, setView] = useState(start);
  const [items, setItems] = useState(initialItems);
  const [hasSynced, setSynced] = useState(false);
  const [entryFor, setEntryFor] = useState<string | null>(null);
  const [partial, setPartial] = useState<string | null>(null);
  const [finish, setFinish] = useState(false);
  const [finished, setFinished] = useState(false);
  const [expense, setExpense] = useState<'expense' | 'journal' | null>(null);
  const [flash, flashItems] = useFlash();
  const [busy, run] = useBusy();

  const set = (id: string, p: Partial<Item>) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));
  const match = (ids: string[], how = 'Matched') => {
    const before = items.filter((i) => ids.includes(i.id));
    ids.forEach((id) => set(id, { state: 'matched', how }));
    flashItems(...ids);
    toast({
      title: ids.length === 1 ? `${how}: ${before[0].bank.desc}` : `${ids.length} lines matched`,
      action: { label: 'Undo', onClick: () => before.forEach((b) => set(b.id, { state: 'open', how: undefined })) },
    });
  };
  const exclude = (id: string) => {
    set(id, { state: 'excluded' });
    toast({ title: 'Line excluded', description: 'It won’t count towards the difference.', action: { label: 'Undo', onClick: () => set(id, { state: 'open' }) } });
  };
  const sync = () => run('sync', () => {
    if (hasSynced) { toast({ kind: 'info', title: 'Already up to date', description: 'GTBank ••4821 · synced just now' }); return; }
    setSynced(true);
    setItems((l) => [...synced, ...l]);
    flashItems(...synced.map((s) => s.id));
    toast({ title: '2 new lines from GTBank', description: 'Statement now runs to 23 Oct' });
  }, 1400);

  return (
    <Screen page={view} crumbs={crumbsFor(view)} onNavigate={setView} search="Search accounts">
      {view === OVERVIEW && (
        <Overview
          first={start === OVERVIEW} open={items.filter((i) => i.state === 'open').length + 9} finished={finished}
          onRecon={() => setView(RECON)} onNew={setExpense}
          onToast={(t, d) => toast({ title: t, description: d })}
        />
      )}
      {view === RECON && (
        <Recon
          first={start === RECON} items={items} flash={flash} finished={finished} syncing={busy === 'sync'} synced={hasSynced}
          onMatch={(id) => { const i = items.find((x) => x.id === id)!; if (i.kind === 'partial') setPartial(id); else match([id]); }}
          onMatchAll={(ids) => match(ids)}
          onCreate={setEntryFor} onExclude={exclude}
          onReopen={(id) => { set(id, { state: 'open', how: undefined }); flashItems(id); }}
          onSync={sync} onFinish={() => setFinish(true)}
        />
      )}
      {!COVERED.includes(view) && <NotInSample id={view} covered={COVERED} onGo={setView} />}

      <EntryPanel
        item={items.find((i) => i.id === entryFor)}
        onClose={() => setEntryFor(null)}
        onSave={(account) => { const id = entryFor!; setEntryFor(null); match([id], `Entry created in ${account}`); }}
      />
      <ConfirmDialog
        open={!!partial}
        onClose={() => setPartial(null)}
        onConfirm={() => { const id = partial!; setPartial(null); match([id], 'Part payment recorded'); }}
        title="Record a part payment?"
        description={(() => { const i = items.find((x) => x.id === partial); return i?.book ? `${naira(i.bank.amount)} goes against ${i.book.ref} (${naira(i.book.amount)}). ${naira(i.book.amount - i.bank.amount)} stays open on the invoice.` : ''; })()}
        confirmLabel="Record part payment"
      />
      <ConfirmDialog
        open={finish}
        onClose={() => setFinish(false)}
        onConfirm={() => { setFinish(false); setFinished(true); toast({ title: 'Reconciliation finished', description: 'GTBank ••4821 is reconciled to 23 Oct. Matched lines are locked.' }); }}
        title="Finish reconciliation?"
        description="Matched lines are locked and the statement balance is saved as reconciled. You can reopen it from the history."
        confirmLabel="Finish"
      />
      <RecordPanel kind={expense} onClose={() => setExpense(null)} onSave={(what, amt) => { setExpense(null); toast({ title: `${what} recorded`, description: naira(amt) }); }} />
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Overview
 * ---------------------------------------------------------------------------------------------- */

const flow = {
  '6m': { cats: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], inn: [31, 34, 29, 36, 39.4, 42.7], out: [-28, -30, -31, -33, -36.7, -37.6], net: [3, 4, -2, 3, 2.7, 5.1] },
  '12m': { cats: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], inn: [26, 33, 22, 25, 28, 30, 31, 34, 29, 36, 39.4, 42.7], out: [-24, -29, -23, -24, -26, -27, -28, -30, -31, -33, -36.7, -37.6], net: [2, 4, -1, 1, 2, 3, 3, 4, -2, 3, 2.7, 5.1] },
};

function Overview({ first, open, finished, onRecon, onNew, onToast }: { first: boolean; open: number; finished: boolean; onRecon: () => void; onNew: (k: 'expense' | 'journal') => void; onToast: (t: string, d?: string) => void }) {
  const [period, setPeriod] = useState<'6m' | '12m'>('6m');
  const f = flow[period];
  const gtb = finished ? 0 : open - 9 + 6;
  return (
    <View id={OVERVIEW} skeleton={first ? undefined : <SkeletonDashboard />}>
      <PageHeader title="Accounts" description="Financial position at 24 October 2024" actions={<><Button variant="secondary" leadingIcon={<BookIcon />} onClick={() => onNew('journal')}>New journal</Button><Button leadingIcon={<PlusIcon />} onClick={() => onNew('expense')}>Record expense</Button></>} />
      <Grid cols="4">
        <StatCard icon={<BankIcon />} label="Cash in bank" value="₦86.4M" trend={{ value: '6.1%', direction: 'up', label: 'vs Sep' }} spark={[62, 70, 68, 74, 81, 86]} onClick={onRecon} />
        <StatCard icon={<ArrowDownRightIcon />} tone="green" label="Money in · Oct" value="₦42.7M" trend={{ value: '8.3%', direction: 'up', label: 'vs Sep' }} />
        <StatCard icon={<ArrowUpRightIcon />} tone="rose" label="Money out · Oct" value="₦37.6M" trend={{ value: '2.4%', direction: 'up', good: 'down', label: 'vs Sep' }} />
        <StatCard icon={<CoinIcon />} tone="violet" label="Net profit · YTD" value="₦28.9M" context="15.7% margin" />
      </Grid>
      <Grid cols="2-1">
        <Card title="Cash flow" caption="Money in, money out and net, ₦ millions" actions={<Select size="sm" value={period} onChange={(v) => setPeriod(v as '6m' | '12m')} options={[{ value: '6m', label: 'Last 6 months' }, { value: '12m', label: 'Last 12 months' }]} />}>
          <BarChart key={period} mode="grouped" height="lg" format={(v) => `${v}M`} categories={f.cats} series={[{ name: 'Money in', color: 'green', values: f.inn }, { name: 'Money out', color: 'rose', values: f.out }]} line={{ name: 'Net', values: f.net }} />
          <Legend className="mt-auto pt-3" items={[{ label: 'Money in', color: 'green' }, { label: 'Money out', color: 'rose' }, { label: 'Net', color: 'brand' }]} />
        </Card>
        <Card title="Bank accounts" caption="4 accounts">
          <List>
            {([['GTBank ••4821', 'Current · synced 5m ago', '₦52.1M', gtb], ['Access ••0937', 'Payroll · synced 1h ago', '₦21.8M', 0], ['Zenith ••5520', 'USD · $8,140', '₦9.9M', 3], ['Petty cash', 'Cash', '₦2.6M', 0]] as [string, string, string, number][]).map(([n, m, v, u]) => (
              <ListItem
                key={n}
                onClick={n.startsWith('GTBank') ? onRecon : () => onToast(u ? `${n}: ${u} lines to match` : `${n} is reconciled`, 'This sample reconciles GTBank ••4821.')}
                leading={<IconBadge icon={<BankIcon />} tone={u ? 'amber' : 'brand'} />}
                title={n} subtitle={m} trailing={v} trailingMeta={u ? <span className="text-amber-ink">{u} to reconcile</span> : 'Reconciled'}
              />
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
        <Card title="Needs attention" actions={<CardLink onClick={onRecon}>Reconcile</CardLink>}>
          <List>
            <ListItem onClick={onRecon} leading={<IconBadge icon={<RefreshIcon />} />} title={finished ? 'GTBank reconciled' : `${open} bank lines to match`} subtitle="GTBank, Zenith" trailing={<StatusPill kind={finished ? 'success' : 'warning'}>{finished ? 'Done' : 'Pending'}</StatusPill>} />
            <ListItem onClick={() => onToast('VAT return prepared', 'October · ₦3.1M · due 21 Nov')} leading={<IconBadge icon={<ReceiptIcon />} />} title="VAT return due" subtitle="21 Nov · ₦3.1M" trailing={<StatusPill kind="danger">Due soon</StatusPill>} />
            <ListItem onClick={() => onToast('6 bills sent for approval', '₦4.4M')} leading={<IconBadge icon={<WalletIcon />} />} title="6 bills to approve" subtitle="₦4.4M" trailing={<StatusPill kind="info">Review</StatusPill>} />
          </List>
        </Card>
      </Grid>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Bank reconciliation
 * ---------------------------------------------------------------------------------------------- */

function LineBox({ l, refId, muted }: { l: Line; refId?: string; muted?: boolean }) {
  return (
    <div className={cx('flex min-w-0 flex-1 items-center gap-3 rounded-lg border px-3 py-2', muted ? 'border-line-subtle bg-surface-page' : 'border-line bg-surface')}>
      <span className="w-12 shrink-0 text-caption text-fg-muted">{l.date}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-table font-medium text-fg">{l.desc}</p>
        {refId && <p className="text-caption text-brand">{refId}</p>}
      </div>
      <span className={cx('shrink-0 text-table font-semibold tabular-nums', l.dir === 'in' ? 'text-green-ink' : 'text-fg')}>{l.dir === 'in' ? '+' : '−'}{naira(l.amount)}</span>
    </div>
  );
}

function Recon({ first, items, flash, finished, syncing, synced, onMatch, onMatchAll, onCreate, onExclude, onReopen, onSync, onFinish }: {
  first: boolean; items: Item[]; flash: string[]; finished: boolean; syncing: boolean; synced: boolean;
  onMatch: (id: string) => void; onMatchAll: (ids: string[]) => void; onCreate: (id: string) => void; onExclude: (id: string) => void; onReopen: (id: string) => void; onSync: () => void; onFinish: () => void;
}) {
  const [tab, setTab] = useState('open');
  const [q, setQ] = useState('');
  const shown = items.filter((i) => i.state === tab && (!q || i.bank.desc.toLowerCase().includes(q.toLowerCase())));
  const open = items.filter((i) => i.state === 'open');
  const matched = items.filter((i) => i.state === 'matched');
  const exact = open.filter((i) => i.kind === 'exact');
  const signed = (i: Item) => (i.bank.dir === 'in' ? i.bank.amount : -i.bank.amount);
  const diff = Math.abs(open.reduce((s, i) => s + signed(i), 0));
  const statement = 52104300 + (synced ? 1800000 - 263 : 0);
  return (
    <View id={RECON} skeleton={first ? undefined : <SkeletonList headers={['Bank statement', 'Match', 'In your books']} />}>
      <PageHeader
        title="Bank reconciliation"
        description={`GTBank ••4821 · statement to ${synced ? '23' : '22'} Oct 2024`}
        actions={<>
          <Button variant="secondary" leadingIcon={<RefreshIcon />} loading={syncing} onClick={onSync}>Sync bank</Button>
          <Button disabled={finished || open.length > 0} onClick={onFinish}>{finished ? 'Reconciled' : 'Finish reconciliation'}</Button>
        </>}
      />
      {finished
        ? <Callout kind="success" title="Reconciled to 23 Oct">Books and statement agree. Matched lines are locked.</Callout>
        : open.length > 0 && exact.length > 1 && <Callout kind="info" title={`${exact.length} lines match exactly`} action={<Button size="sm" variant="tertiary" onClick={() => onMatchAll(exact.map((i) => i.id))}>Match all</Button>}>Same amount and reference on both sides.</Callout>}
      <TableCard
        summary={<SummaryStrip
          segments={[
            { label: 'Statement balance', value: naira(statement), context: `GTBank, ${synced ? '23' : '22'} Oct` },
            { label: 'Balance in books', value: naira(statement - diff), context: 'Ledger 1010' },
            { label: 'Difference', value: naira(diff), context: open.length ? `${open.length} lines unmatched` : 'All matched', tone: diff ? 'amber' : undefined },
            { label: 'Matched this month', value: String(184 + matched.length), context: `of ${190 + items.length} lines` },
          ]}
          breakdown={[{ label: 'Matched', value: 184 + matched.length, color: 'green' }, { label: 'Suggested', value: open.filter((i) => i.kind !== 'none').length || 0.001, color: 'chart-2' }, { label: 'No match', value: open.filter((i) => i.kind === 'none').length || 0.001, color: 'amber' }]}
        />}
        tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'open', label: 'To match' }, { id: 'matched', label: 'Matched' }, { id: 'excluded', label: 'Excluded' }]} />}
        toolbar={<TableToolbar start={<SearchInput placeholder="Search transactions" value={q} onChange={(e) => setQ(e.target.value)} />} />}
      >
        <div key={tab} className="flex animate-fade-in flex-col gap-2 px-3.5 pb-3.5">
          {shown.length > 0 && (
            <div className="hidden grid-cols-[1fr_auto_1fr] gap-3 px-1 text-caption font-medium text-fg-muted md:grid">
              <span>Bank statement</span><span className="w-col-sm text-center">Match</span><span>In your books</span>
            </div>
          )}
          {shown.map((m) => (
            <div key={m.id} className={cx('grid grid-cols-1 items-center gap-2 rounded-xl max-md:border max-md:border-line-subtle max-md:p-2 md:grid-cols-[1fr_auto_1fr] md:gap-3', flash.includes(m.id) && 'animate-row-flash')}>
              <LineBox l={m.bank} />
              <div className="flex w-col-sm flex-col items-center gap-1 max-md:order-last max-md:w-auto max-md:flex-row max-md:justify-between max-md:px-1">
                {m.state === 'open' && (
                  <>
                    {m.kind === 'exact' && <StatusPill kind="success">Exact match</StatusPill>}
                    {m.kind === 'partial' && <StatusPill kind="warning">Partial</StatusPill>}
                    {m.kind === 'none' && <StatusPill kind="neutral">No match</StatusPill>}
                    <span className="flex items-center gap-1">
                      {m.kind !== 'none' && <Button size="sm" variant={m.kind === 'exact' ? 'primary' : 'secondary'} leadingIcon={<LinkIcon />} disabled={finished} onClick={() => onMatch(m.id)}>Match</Button>}
                      <ActionMenu label={`More for ${m.bank.desc}`} items={[...(m.kind === 'none' ? [{ label: 'Create entry', icon: <PlusIcon />, onSelect: () => onCreate(m.id) }] : []), { label: 'Exclude', icon: <BlockIcon />, onSelect: () => onExclude(m.id) }]} />
                    </span>
                  </>
                )}
                {m.state === 'matched' && <><StatusPill kind="success">Matched</StatusPill>{!finished && <Button size="sm" variant="tertiary" leadingIcon={<RepeatIcon />} onClick={() => onReopen(m.id)}>Unmatch</Button>}</>}
                {m.state === 'excluded' && <><StatusPill kind="neutral">Excluded</StatusPill><Button size="sm" variant="tertiary" leadingIcon={<RepeatIcon />} onClick={() => onReopen(m.id)}>Restore</Button></>}
              </div>
              {m.book ? (
                <LineBox l={m.book} refId={m.book.ref} muted />
              ) : m.state === 'matched' ? (
                <div className="flex items-center gap-2 rounded-lg border border-line-subtle bg-surface-page px-3 py-2 text-table text-fg-secondary"><span className="size-icon-sm text-green-ink"><TickCircleIcon /></span>{m.how}</div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-dashed border-line-strong px-3 py-2">
                  <span className="text-table text-fg-muted">No match found</span>
                  {m.state === 'open' && <Button size="sm" variant="tertiary" leadingIcon={<PlusIcon />} onClick={() => onCreate(m.id)}>Create entry</Button>}
                </div>
              )}
            </div>
          ))}
          {!shown.length && (
            <EmptyState
              icon={tab === 'open' && !q ? <TickCircleIcon /> : <SearchIcon />}
              title={q ? 'No transactions match' : tab === 'open' ? 'Everything is matched' : tab === 'matched' ? 'Nothing matched yet' : 'Nothing excluded'}
              description={tab === 'open' && !q && !finished ? 'Finish the reconciliation to lock it.' : undefined}
              action={tab === 'open' && !q && !finished ? <Button onClick={onFinish}>Finish reconciliation</Button> : undefined}
            />
          )}
        </div>
      </TableCard>
    </View>
  );
}

function EntryPanel({ item, onClose, onSave }: { item?: Item; onClose: () => void; onSave: (account: string) => void }) {
  const [account, setAccount] = useState('6810');
  const [busy, run] = useBusy();
  const accounts = [{ value: '6810', label: 'Bank charges', meta: '6810' }, { value: '6400', label: 'Utilities', meta: '6400' }, { value: '2200', label: 'VAT payable', meta: '2200' }];
  return (
    <SidePanel
      open={!!item} onClose={onClose} size="sm" title="Create entry" meta={item?.bank.desc}
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button leadingIcon={<SaveIcon />} loading={busy === 'save'} onClick={() => run('save', () => onSave(accounts.find((a) => a.value === account)!.label))}>Create and match</Button></>}
    >
      {item && (
        <>
          <PanelSection title="From the statement">
            <DescriptionList items={[{ label: 'Date', value: `${item.bank.date} 2024` }, { label: 'Description', value: item.bank.desc }, { label: 'Amount', value: `${item.bank.dir === 'in' ? '+' : '−'}${naira(item.bank.amount)}` }]} />
          </PanelSection>
          <Select label="Account" required searchable value={account} onChange={setAccount} options={accounts} hint="Bank charges are suggested from similar lines." />
          <Input label="Memo" defaultValue={item.bank.desc} />
        </>
      )}
    </SidePanel>
  );
}

function RecordPanel({ kind, onClose, onSave }: { kind: 'expense' | 'journal' | null; onClose: () => void; onSave: (what: string, amount: number) => void }) {
  const [amount, setAmount] = useState<number | undefined>();
  const [date, setDate] = useState<string | undefined>('2024-10-24');
  const [account, setAccount] = useState('6300');
  const [tried, setTried] = useState(false);
  const [busy, run] = useBusy();
  const close = () => { setAmount(undefined); setTried(false); onClose(); };
  const what = kind === 'journal' ? 'Journal' : 'Expense';
  return (
    <SidePanel
      open={!!kind} onClose={close} title={kind === 'journal' ? 'New journal' : 'Record expense'} meta={kind === 'journal' ? 'JNL-0318' : 'Paid from a bank or cash account'}
      footer={<><Button variant="destructive" onClick={close}>Cancel</Button><Button leadingIcon={<TickCircleIcon />} loading={busy === 'save'} onClick={() => { setTried(true); if (amount) run('save', () => { const a = amount; setAmount(undefined); setTried(false); onSave(what, a); }); }}>{kind === 'journal' ? 'Post journal' : 'Save expense'}</Button></>}
    >
      <MoneyInput label="Amount" required value={amount} onChange={setAmount} error={tried && !amount ? 'Enter an amount' : undefined} />
      <DatePicker label="Date" required value={date} onChange={setDate} />
      <Select label={kind === 'journal' ? 'Debit account' : 'Expense account'} value={account} onChange={setAccount} options={[{ value: '6300', label: 'Office supplies', meta: '6300' }, { value: '6400', label: 'Utilities', meta: '6400' }, { value: '6500', label: 'Travel', meta: '6500' }]} />
      <Select label={kind === 'journal' ? 'Credit account' : 'Paid from'} value="1010" options={[{ value: '1010', label: 'GTBank ••4821', meta: '1010' }, { value: '1050', label: 'Petty cash', meta: '1050' }]} />
      <Textarea label="Memo" rows={2} placeholder="What was this for?" />
    </SidePanel>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Stories
 * ---------------------------------------------------------------------------------------------- */

type Story = StoryObj<{ start: string }>;
const render: Story['render'] = ({ start }) => <ToastProvider><AccountsApp key={start} start={start} /></ToastProvider>;
const argTypes: Story['argTypes'] = {
  start: { name: 'Opens on', control: 'inline-radio', options: COVERED, labels: { [OVERVIEW]: 'Overview', [RECON]: 'Bank reconciliation' } as Record<string, string> },
};

export const Accounts: Story = { name: 'Accounts', args: { start: OVERVIEW }, argTypes, render };
export const AccountsPhone: Story = { ...Accounts, name: 'Accounts · phone', parameters: { ...onPhone } };
