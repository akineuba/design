import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { View, NotInSample, crumbsFor, useFlash, useBusy, useReplayEntrances, SkeletonDashboard, SkeletonList, SkeletonHeader } from './flow';
import { Grid, Stack } from '../components/Grid/Grid';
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
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import { ColumnCustomizer } from '../components/ColumnCustomizer/ColumnCustomizer';
import { ViewToggle } from '../components/ViewToggle/ViewToggle';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { ActivityTimeline, type ActivityEvent } from '../components/Timeline/Timeline';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { SidePanel, PanelSection, PanelTiles } from '../components/SidePanel/SidePanel';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../components/Modal/Modal';
import { Input, Textarea } from '../components/Input/Input';
import { MoneyInput } from '../components/MoneyInput/MoneyInput';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { MultiSelect } from '../components/MultiSelect/MultiSelect';
import { RadioGroup } from '../components/Radio/Radio';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { Accordion, AccordionItem } from '../components/Accordion/Accordion';
import { LineItems } from '../components/LineItems/LineItems';
import { Callout } from '../components/Callout/Callout';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import {
  CartIcon, CopyIcon, DownloadIcon, EditIcon, EyeIcon, GridIcon, ListIcon, MailIcon, MoneyReceiveIcon, PenIcon, PlusIcon,
  PrinterIcon, ReceiptIcon, SaveIcon, SendIcon, TickCircleIcon, TrashIcon, UsersIcon, WalletIcon, BlockIcon, SearchIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Sales', parameters: { layout: 'fullscreen' } };
export default meta;

/*
 * One interactive screen for the Sales module. Ada Okafor is an admin at Wragby Solutions; it's
 * Thursday 24 October 2024. Overview, Invoices and Customers are real pages (pick them in the menu
 * or follow links); an invoice opens its own page. Everything is live: create and send an invoice,
 * record a payment, send a reminder, duplicate or void, add, edit and delete customers, filter,
 * search, choose columns, switch to cards. Panels, popups, modals and confirms all open from clicks.
 * (This module also hosts the old "Panels & popups" samples: they all live on Customers now.)
 */

const OVERVIEW = 'sales/overview';
const INVOICES = 'sales/invoices';
const CUSTOMERS = 'sales/customers';
const COVERED = [OVERVIEW, INVOICES, CUSTOMERS];

const naira = (n: number) => `₦${Math.round(n).toLocaleString('en-NG')}`;
const short = (n: number) => (n >= 1e6 ? `₦${(n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '')}M` : n >= 1e3 ? `₦${Math.round(n / 1e3)}K` : naira(n));

/* ------------------------------------------------------------------------------------------------
 * Data
 * ---------------------------------------------------------------------------------------------- */

type InvStatus = 'draft' | 'sent' | 'partly' | 'paid' | 'overdue' | 'void';
const invStatus: Record<InvStatus, [StatusKind, string]> = {
  draft: ['neutral', 'Draft'], sent: ['info', 'Sent'], partly: ['warning', 'Partly paid'], paid: ['success', 'Paid'], overdue: ['danger', 'Overdue'], void: ['neutral', 'Void'],
};
type InvLine = { id: string; item: string; qty?: number; rate?: number };
interface Inv { id: string; customer: string; date: string; due: string; amount: number; paid: number; status: InvStatus; late?: string; lines: InvLine[] }

const line = (id: string, item: string, qty: number, rate: number): InvLine => ({ id, item, qty, rate });
const withVat = (lines: InvLine[]) => lines.reduce((s, l) => s + (l.qty ?? 0) * (l.rate ?? 0), 0) * 1.075;
const inv = (id: string, customer: string, date: string, due: string, lines: InvLine[], paid: number, status: InvStatus, late?: string): Inv => ({ id, customer, date, due, amount: withVat(lines), paid, status, late, lines });

const initialInvoices: Inv[] = [
  inv('INV-0432', 'Coral Health', '24 Oct', '—', [line('1', 'Staff wellness workshop', 1, 353488.37)], 0, 'draft'),
  inv('INV-0431', 'Coral Health', '10 Oct', '28 Oct', [line('1', 'Clinic booking app — milestone 2', 1, 2232558.14)], 0, 'sent'),
  inv('INV-0430', 'Northwind Retail', '9 Oct', '24 Oct', [line('1', 'POS integration support', 1, 786511.63)], 845500, 'paid'),
  inv('INV-0429', 'Bluechip Foods', '8 Oct', '25 Oct', [line('1', 'Packaging design, 3 SKUs', 3, 283720.93)], 500000, 'partly'),
  inv('INV-0427', 'Zenith Logistics', '5 Oct', '22 Oct', [line('1', 'Fleet dashboard — October retainer', 1, 1674418.6)], 0, 'sent'),
  inv('INV-0418', 'Chioma Eze', '28 Sep', '12 Oct', [line('1', 'Brand photography, half day', 1, 1116279.07)], 1200000, 'paid'),
  inv('INV-0402', 'Kora Studios', '20 Sep', '19 Oct', [line('1', 'Website redesign — discovery', 1, 650000), line('2', 'UI design, 24 screens', 24, 50000), line('3', 'Front-end build (sprint 1)', 1, 850000)], 1652500, 'overdue', 'Overdue by 5 days'),
  inv('INV-0399', 'Lagos Tech Hub', '18 Sep', '2 Oct', [line('1', 'Event microsite', 1, 595348.84)], 0, 'overdue', 'Overdue by 22 days'),
];
const balance = (i: Inv) => Math.max(0, i.amount - i.paid);

type CustStatus = 'active' | 'hold' | 'inactive';
const custStatus: Record<CustStatus, [StatusKind, string]> = { active: ['success', 'Active'], hold: ['warning', 'On hold'], inactive: ['neutral', 'Inactive'] };
interface Cust { id: string; name: string; contact: string; email: string; phone: string; state: string; type: 'business' | 'individual'; since: string; outstanding: number; overdue: number; status: CustStatus }
const initialCustomers: Cust[] = [
  { id: 'CUS-0042', name: 'Quantum Solutions', contact: 'David Olabode', email: 'd.olabode@quantum.ng', phone: '803 555 0142', state: 'Lagos', type: 'business', since: 'Mar 2022', outstanding: 1420000, overdue: 340000, status: 'active' },
  { id: 'CUS-0041', name: 'Northwind Retail', contact: 'Funke Adewale', email: 'accounts@northwind.ng', phone: '802 555 0190', state: 'Lagos', type: 'business', since: 'Jan 2022', outstanding: 0, overdue: 0, status: 'active' },
  { id: 'CUS-0039', name: 'Bluechip Foods', contact: 'Ibrahim Sule', email: 'finance@bluechip.com', phone: '809 555 0117', state: 'Abuja (FCT)', type: 'business', since: 'Jun 2021', outstanding: 415000, overdue: 0, status: 'active' },
  { id: 'CUS-0036', name: 'Zenith Logistics', contact: 'Ngozi Okafor', email: 'ap@zenithlog.ng', phone: '803 555 0163', state: 'Rivers', type: 'business', since: 'Feb 2020', outstanding: 1800000, overdue: 0, status: 'active' },
  { id: 'CUS-0031', name: 'Kora Studios', contact: 'Tunde Kora', email: 'accounts@korastudios.ng', phone: '817 555 0101', state: 'Lagos', type: 'business', since: 'Sep 2023', outstanding: 1250000, overdue: 1250000, status: 'hold' },
  { id: 'CUS-0027', name: 'Lagos Tech Hub', contact: 'Amaka Eze', email: 'billing@lth.ng', phone: '806 555 0175', state: 'Lagos', type: 'business', since: 'Nov 2022', outstanding: 640000, overdue: 640000, status: 'active' },
  { id: 'CUS-0024', name: 'Coral Health', contact: 'Dr Bisi Lawal', email: 'payables@coral.health', phone: '805 555 0128', state: 'Oyo', type: 'business', since: 'Apr 2021', outstanding: 2780000, overdue: 0, status: 'active' },
  { id: 'CUS-0019', name: 'Chioma Eze', contact: 'Chioma Eze', email: 'chioma@eze.me', phone: '810 555 0139', state: 'Lagos', type: 'individual', since: 'Jul 2024', outstanding: 0, overdue: 0, status: 'inactive' },
];
const states = ['Lagos', 'Abuja (FCT)', 'Rivers', 'Oyo', 'Kano'].map((s) => ({ value: s, label: s }));

/* ------------------------------------------------------------------------------------------------
 * The screen
 * ---------------------------------------------------------------------------------------------- */

type CustPanel = { mode: 'view' | 'edit' | 'create'; id?: string } | null;
type Confirm = { kind: 'void'; id: string } | { kind: 'delete'; ids: string[] } | null;

function SalesApp({ start = OVERVIEW }: { start?: string }) {
  useReplayEntrances();
  const toast = useToast();
  const [view, setView] = useState(start);
  const [openInv, setOpenInv] = useState<string | null>(null);
  const [invoices, setInvoices] = useState(initialInvoices);
  const [customers, setCustomers] = useState(initialCustomers);
  const [events, setEvents] = useState<Record<string, ActivityEvent[]>>({});
  const [invTab, setInvTab] = useState('all');
  const [newInv, setNewInv] = useState<{ customer?: string } | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [custPanel, setCustPanel] = useState<CustPanel>(null);
  const [quickAdd, setQuickAdd] = useState<null | ((name: string) => void)>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [invFlash, flashInv] = useFlash();
  const [custFlash, flashCust] = useFlash();

  const go = (id: string) => { setOpenInv(null); setView(id); };
  const openInvoice = (id: string) => { setView(INVOICES); setOpenInv(id); };
  const openInvoices = (tab = 'all') => { setInvTab(tab); go(INVOICES); };
  const openCustomer = (name: string) => {
    const c = customers.find((x) => x.name === name);
    go(CUSTOMERS);
    if (c) setCustPanel({ mode: 'view', id: c.id });
  };
  const log = (id: string, e: ActivityEvent) => setEvents((m) => ({ ...m, [id]: [e, ...(m[id] ?? [])] }));
  const patchInv = (id: string, p: Partial<Inv>) => setInvoices((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const recordPayment = (id: string, amount: number, method: string) => {
    const i = invoices.find((x) => x.id === id)!;
    const paid = i.paid + amount;
    patchInv(id, { paid, status: paid >= i.amount - 1 ? 'paid' : 'partly', late: paid >= i.amount - 1 ? undefined : i.late });
    setCustomers((cs) => cs.map((c) => (c.name === i.customer ? { ...c, outstanding: Math.max(0, c.outstanding - amount), overdue: i.status === 'overdue' ? Math.max(0, c.overdue - amount) : c.overdue } : c)));
    log(id, { icon: <WalletIcon />, tone: 'green', title: paid >= i.amount - 1 ? 'Paid in full' : 'Part payment received', meta: `${naira(amount)} · ${method}`, time: 'Just now' });
    flashInv(id);
    toast({ title: 'Payment recorded', description: `${naira(amount)} from ${i.customer} · ${id}` });
  };
  const sendReminder = (id: string) => {
    const i = invoices.find((x) => x.id === id)!;
    const c = customers.find((x) => x.name === i.customer);
    log(id, { icon: <MailIcon />, title: 'Reminder sent', meta: `To ${c?.email ?? i.customer}`, time: 'Just now' });
    toast({ title: 'Reminder sent', description: `${id} · ${i.customer}` });
  };
  const nextId = () => `INV-0${Math.max(...invoices.map((i) => Number(i.id.slice(4)) || 0)) + 1}`;
  const createInvoice = (draft: { customer: string; due: string; lines: InvLine[] }, send: boolean) => {
    const id = nextId();
    const row: Inv = { id, customer: draft.customer, date: '24 Oct', due: send ? draft.due : '—', amount: withVat(draft.lines), paid: 0, status: send ? 'sent' : 'draft', lines: draft.lines };
    setInvoices((l) => [row, ...l]);
    log(id, { icon: send ? <SendIcon /> : <TickCircleIcon />, title: send ? 'Invoice sent' : 'Draft saved', meta: 'By Ada Okafor', time: 'Just now' });
    setNewInv(null);
    setInvTab('all');
    if (view !== INVOICES || openInv) go(INVOICES);
    flashInv(id);
    toast({ title: send ? `${id} sent to ${draft.customer}` : `${id} saved as a draft`, description: naira(row.amount), action: { label: 'View', onClick: () => openInvoice(id) } });
  };
  const duplicate = (id: string) => {
    const i = invoices.find((x) => x.id === id)!;
    const nid = nextId();
    setInvoices((l) => [{ ...i, id: nid, date: '24 Oct', due: '—', paid: 0, status: 'draft', late: undefined }, ...l]);
    setInvTab('all');
    flashInv(nid);
    toast({ title: `Duplicated as ${nid}`, description: 'Saved as a draft', action: { label: 'View', onClick: () => openInvoice(nid) } });
  };
  const markSent = (id: string) => {
    patchInv(id, { status: 'sent', due: '23 Nov' });
    log(id, { icon: <SendIcon />, title: 'Invoice sent', meta: 'By Ada Okafor', time: 'Just now' });
    flashInv(id);
    toast({ title: `${id} sent` });
  };

  const saveCustomer = (c: Cust, isNew: boolean) => {
    setCustomers((cs) => (isNew ? [c, ...cs] : cs.map((x) => (x.id === c.id ? c : x))));
    setCustPanel(isNew ? null : { mode: 'view', id: c.id });
    flashCust(c.id);
    toast({ title: isNew ? 'Customer added' : 'Customer saved', description: c.name, action: isNew ? { label: 'View', onClick: () => setCustPanel({ mode: 'view', id: c.id }) } : undefined });
  };
  const deleteCustomers = (ids: string[]) => {
    const gone = customers.filter((c) => ids.includes(c.id));
    setCustomers((cs) => cs.filter((c) => !ids.includes(c.id)));
    setCustPanel(null);
    toast({
      title: gone.length === 1 ? `${gone[0].name} deleted` : `${gone.length} customers deleted`,
      action: { label: 'Undo', onClick: () => { setCustomers((cs) => [...gone, ...cs].sort((a, b) => b.id.localeCompare(a.id))); flashCust(...ids); } },
    });
  };
  const addQuick = (name: string, email: string) => {
    const id = `CUS-00${Math.max(...customers.map((c) => Number(c.id.slice(4)) || 0)) + 1}`;
    const c: Cust = { id, name, contact: '', email, phone: '', state: 'Lagos', type: 'business', since: 'Oct 2024', outstanding: 0, overdue: 0, status: 'active' };
    setCustomers((cs) => [c, ...cs]);
    flashCust(id);
    return c;
  };

  const inv = openInv ? invoices.find((i) => i.id === openInv) : undefined;
  const crumbs = inv ? crumbsFor(INVOICES, go, { label: inv.id }) : crumbsFor(view);

  return (
    <Screen page={view} crumbs={crumbs} onNavigate={go} search={view === CUSTOMERS ? 'Search customers' : 'Search invoices'}>
      {view === OVERVIEW && <Overview first={start === OVERVIEW} invoices={invoices} onInvoices={openInvoices} onInvoice={openInvoice} onCustomer={openCustomer} onCustomers={() => go(CUSTOMERS)} onNew={() => setNewInv({})} />}
      {view === INVOICES && !inv && (
        <Invoices
          rows={invoices} tab={invTab} setTab={setInvTab} flash={invFlash}
          onOpen={openInvoice} onNew={() => setNewInv({})} onPay={setPaying} onRemind={sendReminder} onDuplicate={duplicate} onSend={markSent}
          onVoid={(id) => setConfirm({ kind: 'void', id })}
        />
      )}
      {view === INVOICES && inv && (
        <InvoiceDetail
          key={inv.id} inv={inv} customer={customers.find((c) => c.name === inv.customer)} events={events[inv.id] ?? []}
          onBack={() => setOpenInv(null)} onPay={() => setPaying(inv.id)} onRemind={() => sendReminder(inv.id)} onSend={() => markSent(inv.id)}
          onCustomer={() => openCustomer(inv.customer)} onDuplicate={() => duplicate(inv.id)} onVoid={() => setConfirm({ kind: 'void', id: inv.id })}
          onPrint={() => toast({ kind: 'info', title: `Preparing ${inv.id} to print`, description: 'PDF · A4' })}
        />
      )}
      {view === CUSTOMERS && (
        <Customers
          first={start === CUSTOMERS} rows={customers} flash={custFlash} active={custPanel?.id}
          onOpen={(id) => setCustPanel({ mode: 'view', id })} onEdit={(id) => setCustPanel({ mode: 'edit', id })} onNew={() => setCustPanel({ mode: 'create' })}
          onQuickAdd={() => setQuickAdd(() => (n: string) => toast({ title: 'Customer added', description: n }))}
          onInvoice={(name) => setNewInv({ customer: name })} onDelete={(ids) => setConfirm({ kind: 'delete', ids })}
        />
      )}
      {!COVERED.includes(view) && <NotInSample id={view} covered={COVERED} onGo={go} />}

      <NewInvoicePanel
        open={!!newInv} preset={newInv?.customer} customers={customers} nextId={nextId()}
        onClose={() => setNewInv(null)} onSave={createInvoice}
        onAddCustomer={(pick) => setQuickAdd(() => pick)}
      />
      <PaymentPanel inv={invoices.find((i) => i.id === paying)} onClose={() => setPaying(null)} onSave={(amt, method) => { recordPayment(paying!, amt, method); setPaying(null); }} />
      <CustomerPanel
        state={custPanel} customer={customers.find((c) => c.id === custPanel?.id)} nextId={`CUS-00${Math.max(...customers.map((c) => Number(c.id.slice(4)) || 0)) + 1}`}
        invoices={invoices}
        onClose={() => setCustPanel(null)} onMode={(mode) => setCustPanel((p) => (p ? { ...p, mode } : p))}
        onSave={saveCustomer} onDelete={(id) => setConfirm({ kind: 'delete', ids: [id] })}
        onInvoice={(name) => setNewInv({ customer: name })} onOpenInvoice={(id) => { setCustPanel(null); openInvoice(id); }}
      />
      <QuickAddModal open={!!quickAdd} onClose={() => setQuickAdd(null)} onSave={(name, email) => { const c = addQuick(name, email); quickAdd?.(c.name); setQuickAdd(null); }} />
      <ConfirmDialog
        open={confirm?.kind === 'void'}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm?.kind !== 'void') return;
          patchInv(confirm.id, { status: 'void', late: undefined });
          log(confirm.id, { icon: <BlockIcon />, tone: 'rose', title: 'Invoice voided', meta: 'By Ada Okafor', time: 'Just now' });
          flashInv(confirm.id);
          toast({ title: `${confirm.id} voided`, description: 'It stays in your records for audit.' });
          setConfirm(null);
        }}
        tone="danger"
        title={confirm?.kind === 'void' ? `Void ${confirm.id}?` : ''}
        description="The customer no longer owes this amount. Voided invoices stay in your records and can't be edited."
        confirmLabel="Void invoice"
        cancelLabel="Keep invoice"
      />
      <ConfirmDialog
        open={confirm?.kind === 'delete'}
        onClose={() => setConfirm(null)}
        onConfirm={() => { if (confirm?.kind === 'delete') deleteCustomers(confirm.ids); setConfirm(null); }}
        tone="danger"
        title={confirm?.kind === 'delete' ? (confirm.ids.length === 1 ? `Delete ${customers.find((c) => c.id === confirm.ids[0])?.name}?` : `Delete ${confirm.ids.length} customers?`) : ''}
        description={(() => {
          if (confirm?.kind !== 'delete') return '';
          const owed = customers.filter((c) => confirm.ids.includes(c.id)).reduce((s, c) => s + c.outstanding, 0);
          return owed ? `Their invoices stay in your records, including ${naira(owed)} still outstanding.` : 'They have no open invoices, so nothing else changes.';
        })()}
        confirmLabel={confirm?.kind === 'delete' && confirm.ids.length > 1 ? 'Delete customers' : 'Delete customer'}
        cancelLabel="Keep"
      />
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Overview
 * ---------------------------------------------------------------------------------------------- */

const periods = {
  ytd: { label: 'Year to date · 1 Jan – 24 Oct 2024', revenue: '₦184.6M', rTrend: '12.4%', received: 151.3e6, customers: '312', months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], a: [14, 15.5, 16, 17.8, 18.2, 17.6, 19.4, 20.1, 21.6, 24.4], b: [12, 13.1, 14.2, 14.8, 15.1, 15.9, 16.4, 16.2, 17.8, 18.3] },
  q3: { label: 'Q3 2024 · 1 Jul – 30 Sep', revenue: '₦61.1M', rTrend: '18.9%', received: 55.4e6, customers: '268', months: ['Jul', 'Aug', 'Sep'], a: [19.4, 20.1, 21.6], b: [16.4, 16.2, 17.8] },
};

function Overview({ first, invoices, onInvoices, onInvoice, onCustomer, onCustomers, onNew }: {
  first: boolean; invoices: Inv[]; onInvoices: (tab?: string) => void; onInvoice: (id: string) => void; onCustomer: (name: string) => void; onCustomers: () => void; onNew: () => void;
}) {
  const [period, setPeriod] = useState<keyof typeof periods>('ytd');
  const p = periods[period];
  const collected = invoices.reduce((s, i) => s + i.paid, 0) - initialInvoices.reduce((s, i) => s + i.paid, 0);
  const outstanding = 33.3e6 - collected;
  const due = ['INV-0431', 'INV-0427', 'INV-0402', 'INV-0429'].map((id) => invoices.find((i) => i.id === id)!).filter(Boolean);
  return (
    <View id={OVERVIEW} skeleton={first ? undefined : <SkeletonDashboard />}>
      <PageHeader
        title="Sales"
        description={p.label}
        actions={<><Select size="md" value={period} onChange={(v) => setPeriod(v as keyof typeof periods)} options={[{ value: 'ytd', label: 'Year to date' }, { value: 'q3', label: 'Q3 2024' }]} className="w-menu" /><Button leadingIcon={<PlusIcon />} onClick={onNew}>New invoice</Button></>}
      />
      <Grid cols="4">
        <StatCard icon={<CartIcon />} label="Revenue" value={p.revenue} trend={{ value: p.rTrend, direction: 'up', label: 'vs last year' }} spark={p.a} onClick={() => onInvoices('all')} />
        <StatCard icon={<MoneyReceiveIcon />} tone="green" label="Received" value={short(p.received + collected)} trend={{ value: '9.8%', direction: 'up', label: 'vs last year' }} onClick={() => onInvoices('paid')} />
        <StatCard icon={<ReceiptIcon />} tone="amber" label="Outstanding" value={short(outstanding)} context={`${64 - invoices.filter((i) => i.status === 'paid').length + 2} open invoices`} onClick={() => onInvoices('sent')} />
        <StatCard icon={<UsersIcon />} tone="violet" label="Active customers" value={p.customers} trend={{ value: '18', direction: 'up', label: 'new this quarter' }} onClick={onCustomers} />
      </Grid>
      <Grid cols="2-1">
        <Card title="Revenue" caption="Monthly, ₦ millions" actions={<Legend items={[{ label: '2024', color: 'brand' }, { label: '2023', color: 'chart-2' }]} />}>
          <LineChart key={period} height="lg" format={(v) => `${v}M`} categories={p.months} series={[{ name: '2024', values: p.a }, { name: '2023', color: 'chart-2', dashed: true, values: p.b }]} />
        </Card>
        <Card title="Receivables" caption="By age" actions={<CardLink onClick={() => onInvoices('overdue')}>Overdue</CardLink>}>
          <p className="text-2xl font-heading tracking-tight text-fg">{short(outstanding)}</p>
          <p className="mb-3 text-caption text-fg-muted">Across all open invoices</p>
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
        <Card title="Top customers" caption="By revenue, year to date" actions={<CardLink onClick={onCustomers}>View all</CardLink>}>
          <List>
            {[['Zenith Logistics', '₦24.1M', '38 invoices'], ['Bluechip Foods', '₦18.7M', '22 invoices'], ['Northwind Retail', '₦15.2M', '41 invoices'], ['Coral Health', '₦11.9M', '12 invoices']].map(([n, v, m]) => (
              <ListItem key={n} onClick={() => onCustomer(n)} leading={<Avatar name={n} size="md" />} title={n} subtitle={m} trailing={v} />
            ))}
          </List>
        </Card>
        <Card title="Due this week" caption="Open invoices due or overdue" actions={<CardLink onClick={() => onInvoices('sent')}>View all</CardLink>}>
          <List>
            {due.map((i) => {
              const [k, l] = invStatus[i.status];
              return (
                <ListItem
                  key={i.id}
                  onClick={() => onInvoice(i.id)}
                  leading={<IconBadge icon={<ReceiptIcon />} tone={i.status === 'overdue' ? 'rose' : i.status === 'paid' ? 'green' : 'brand'} />}
                  title={`${i.id} · ${i.customer}`}
                  subtitle={i.status === 'paid' ? 'Paid' : i.late ?? `Due ${i.due}`}
                  trailing={<span className="flex items-center gap-2.5"><span className="text-table font-semibold text-fg">{short(balance(i))}</span><StatusPill kind={k}>{l}</StatusPill></span>}
                />
              );
            })}
          </List>
        </Card>
      </Grid>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Invoices
 * ---------------------------------------------------------------------------------------------- */

const invTabs: Record<string, (i: Inv) => boolean> = {
  all: () => true,
  draft: (i) => i.status === 'draft',
  sent: (i) => i.status === 'sent' || i.status === 'partly',
  overdue: (i) => i.status === 'overdue',
  paid: (i) => i.status === 'paid',
};

function Invoices({ rows, tab, setTab, flash, onOpen, onNew, onPay, onRemind, onDuplicate, onSend, onVoid }: {
  rows: Inv[]; tab: string; setTab: (t: string) => void; flash: string[];
  onOpen: (id: string) => void; onNew: () => void; onPay: (id: string) => void; onRemind: (id: string) => void; onDuplicate: (id: string) => void; onSend: (id: string) => void; onVoid: (id: string) => void;
}) {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [customer, setCustomer] = useState<string[]>([]);
  const [pending, setPending] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [visible, setVisible] = useState(['id', 'customer', 'date', 'due', 'amount', 'balance', 'status']);
  const shown = rows.filter(invTabs[tab]).filter((i) => (!q || `${i.id} ${i.customer}`.toLowerCase().includes(q.toLowerCase())) && (!customer.length || customer.includes(i.customer)));
  const open = rows.filter((i) => ['sent', 'partly', 'overdue'].includes(i.status));
  const overdue = rows.filter((i) => i.status === 'overdue');
  const collected = rows.reduce((s, i) => s + i.paid, 0) - initialInvoices.reduce((s, i) => s + i.paid, 0);
  const all: Column<Inv>[] = [
    { key: 'id', header: 'Invoice', render: (r) => <span className="font-medium text-brand">{r.id}</span> },
    { key: 'customer', header: 'Customer', primary: true, render: (r) => <AvatarLabel name={r.customer} /> },
    { key: 'date', header: 'Date' },
    { key: 'due', header: 'Due', render: (r) => (r.late ? <div><p className="text-rose-ink">{r.due}</p><p className="text-caption text-rose-ink">{r.late}</p></div> : r.due) },
    { key: 'amount', header: 'Amount', align: 'right', render: (r) => naira(r.amount) },
    { key: 'balance', header: 'Balance', align: 'right', render: (r) => <span className="font-medium text-fg">{r.status === 'void' ? '—' : naira(balance(r))}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={invStatus[r.status][0]}>{invStatus[r.status][1]}</StatusPill> },
  ];
  const cols = all.filter((c) => visible.includes(c.key as string));
  const custOptions = [...new Set(rows.map((r) => r.customer))].map((c) => ({ value: c, label: c }));
  const sel = rows.filter((r) => selected.includes(r.id));
  return (
    <View id={INVOICES} skeleton={<SkeletonList headers={['Invoice', 'Customer', 'Date', 'Due', 'Amount', 'Balance', 'Status']} />}>
      <PageHeader title="Invoices" description="Bill customers and track what you’re owed" actions={<><Button variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ kind: 'info', title: 'Import from a spreadsheet', description: 'This is a demo, so nothing was imported.' })}>Import</Button><Button leadingIcon={<PlusIcon />} onClick={onNew}>New invoice</Button></>} />
      <TableCard
        summary={
          <SummaryStrip
            segments={[
              { label: 'Outstanding', value: short(33.3e6 - collected), context: `${64 - (rows.filter((r) => r.status === 'paid').length - 2)} invoices` },
              { label: 'Overdue', value: short(overdue.reduce((s, i) => s + balance(i), 0) + 4.8e6), context: `${overdue.length + 7} invoices`, tone: 'rose' },
              { label: 'Due in 30 days', value: short(open.filter((i) => i.status !== 'overdue').reduce((s, i) => s + balance(i), 0) + 13.2e6), context: '41 invoices' },
              { label: 'Paid last 30 days', value: short(21.4e6 + collected), context: `${57 + rows.filter((r) => r.status === 'paid').length - 2} invoices` },
            ]}
            breakdown={[{ label: 'Paid', value: 21.4 + collected / 1e6, color: 'green' }, { label: 'Due', value: 18.2, color: 'chart-2' }, { label: 'Overdue', value: 6.7, color: 'rose' }]}
          />
        }
        tabs={<Tabs value={tab} onChange={(t) => { setTab(t); setSelected([]); }} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'overdue', label: 'Overdue' }, { id: 'paid', label: 'Paid' }]} />}
        toolbar={
          <TableToolbar
            start={<>
              <SearchInput placeholder="Search invoices" value={q} onChange={(e) => setQ(e.target.value)} />
              <FilterPopover count={customer.length} onApply={() => setCustomer(pending)} onClear={() => { setPending([]); setCustomer([]); }}>
                <MultiSelect label="Customer" value={pending} onChange={setPending} options={custOptions} placeholder="Any customer" />
              </FilterPopover>
              {customer.length > 0 && <FilterChip label="Customer" value={customer.length === 1 ? customer[0] : `${customer.length} selected`} onClear={() => { setCustomer([]); setPending([]); }} />}
            </>}
            end={<>
              <ColumnCustomizer columns={all.map((c) => ({ key: c.key as string, label: c.header as string, locked: c.key === 'customer' }))} visible={visible} onApply={({ visible: v }) => setVisible(v)} />
              <Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Download ready', description: `${shown.length} invoices · CSV` })}>Download</Button>
            </>}
          />
        }
        bulkBar={selected.length ? (
          <BulkBar
            count={selected.length}
            summary={`Balance ${naira(sel.reduce((s, r) => s + balance(r), 0))}`}
            onClear={() => setSelected([])}
            actions={<>
              <Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => { toast({ title: 'Download ready', description: `${selected.length} invoices · CSV` }); setSelected([]); }}>Download</Button>
              <Button size="sm" leadingIcon={<SendIcon />} onClick={() => { sel.filter((r) => balance(r) > 0 && r.status !== 'draft' && r.status !== 'void').forEach((r) => onRemind(r.id)); setSelected([]); }}>Send reminders</Button>
            </>}
          />
        ) : undefined}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={64} noun="invoices" />}
      >
        <Table
          columns={cols}
          rows={shown}
          rowKey={(r) => r.id}
          selectable
          selected={selected}
          onSelectedChange={setSelected}
          flashKeys={flash}
          onRowClick={(r) => onOpen(r.id)}
          empty={<EmptyState icon={<SearchIcon />} title="No invoices match" description="Try another tab or clear the search and filters." />}
          rowActions={(r) => (
            <ActionMenu
              label={`Actions for ${r.id}`}
              items={[
                { label: 'View', icon: <EyeIcon />, onSelect: () => onOpen(r.id) },
                ...(r.status === 'draft' ? [{ label: 'Send', icon: <SendIcon />, onSelect: () => onSend(r.id) }] : []),
                ...(balance(r) > 0 && !['draft', 'void'].includes(r.status) ? [{ label: 'Receive payment', icon: <MoneyReceiveIcon />, onSelect: () => onPay(r.id) }, { label: 'Send reminder', icon: <MailIcon />, onSelect: () => onRemind(r.id) }] : []),
                { label: 'Duplicate', icon: <CopyIcon />, onSelect: () => onDuplicate(r.id) },
                ...(r.status !== 'void' && r.status !== 'paid' ? [{ label: 'Void', icon: <TrashIcon />, tone: 'danger' as const, onSelect: () => onVoid(r.id) }] : []),
              ]}
            />
          )}
        />
      </TableCard>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Invoice detail
 * ---------------------------------------------------------------------------------------------- */

function baseEvents(i: Inv): ActivityEvent[] {
  const ev: ActivityEvent[] = [];
  if (i.id === 'INV-0402') ev.push({ icon: <MailIcon />, title: 'Reminder sent', meta: 'To accounts@korastudios.ng', time: '22 Oct' });
  const was = initialInvoices.find((x) => x.id === i.id);
  if (was?.paid) ev.push({ icon: <WalletIcon />, tone: 'green', title: was.status === 'paid' ? 'Paid in full' : 'Part payment received', meta: `${naira(was.paid)} · Bank transfer`, time: '4 Oct' });
  if (was ? was.status !== 'draft' : i.status !== 'draft') ev.push({ icon: <SendIcon />, title: 'Invoice sent', meta: 'By Ada Okafor', time: i.date });
  ev.push({ icon: <TickCircleIcon />, title: 'Invoice created', time: i.date });
  return ev;
}

function InvoiceDetail({ inv: i, customer, events, onBack, onPay, onRemind, onSend, onCustomer, onDuplicate, onVoid, onPrint }: {
  inv: Inv; customer?: Cust; events: ActivityEvent[]; onBack: () => void; onPay: () => void; onRemind: () => void; onSend: () => void; onCustomer: () => void; onDuplicate: () => void; onVoid: () => void; onPrint: () => void;
}) {
  const sub = i.lines.reduce((s, l) => s + (l.qty ?? 0) * (l.rate ?? 0), 0);
  const bal = balance(i);
  const [k, l] = invStatus[i.status];
  const open = bal > 0 && !['draft', 'void'].includes(i.status);
  return (
    <View id={`${INVOICES}/detail`} skeleton={<><SkeletonHeader /><Grid cols="main-side"><SkeletonList headers={['Item', 'Qty', 'Amount']} /><SkeletonHeader /></Grid></>}>
      <DetailHeader
        back={{ label: 'Invoices', onClick: onBack }}
        leading={<IconBadge icon={<ReceiptIcon />} size="lg" />}
        title={i.id}
        status={<StatusPill kind={k}>{l}</StatusPill>}
        meta={[i.customer, `Issued ${i.date} 2024`, i.due === '—' ? 'Not sent yet' : `Due ${i.due} 2024`]}
        actions={<>
          <Button variant="secondary" leadingIcon={<PrinterIcon />} onClick={onPrint}>Print</Button>
          {i.status === 'draft' && <Button leadingIcon={<SendIcon />} onClick={onSend}>Send invoice</Button>}
          {open && <Button variant="secondary" leadingIcon={<MailIcon />} onClick={onRemind}>Send reminder</Button>}
          {open && <Button leadingIcon={<MoneyReceiveIcon />} onClick={onPay}>Receive payment</Button>}
          <ActionMenu variant="header" label="More actions" items={[
            { label: 'Duplicate', icon: <CopyIcon />, onSelect: onDuplicate },
            { label: 'Download PDF', icon: <DownloadIcon />, onSelect: onPrint },
            ...(i.status !== 'void' && i.status !== 'paid' ? [{ label: 'Void invoice', icon: <TrashIcon />, tone: 'danger' as const, onSelect: onVoid }] : []),
          ]} />
        </>}
      />
      {i.status === 'void' && <Callout kind="info" title="This invoice was voided">It no longer counts towards what {i.customer} owes. It’s kept for your records.</Callout>}
      <Grid cols="main-side">
        <Card padding="none">
          <div className="mx-auto flex w-full max-w-paper flex-col gap-6 p-4 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-2xl font-heading tracking-tight text-fg">Invoice</p>
                <p className="text-base text-fg-muted">{i.id}</p>
              </div>
              <div className="text-right text-table text-fg-secondary">
                <p className="font-semibold text-fg">Wragby Solutions Ltd</p>
                <p>14 Adeola Odeku St, Victoria Island</p>
                <p>Lagos, Nigeria</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 text-table">
              <div><p className="text-fg-muted">Billed to</p><p className="font-medium text-fg">{i.customer}</p><p className="truncate text-fg-secondary">{customer?.email}</p></div>
              <div><p className="text-fg-muted">Issued</p><p className="font-medium text-fg">{i.date} 2024</p></div>
              <div><p className="text-fg-muted">Due</p><p className="font-medium text-fg">{i.due === '—' ? '—' : `${i.due} 2024`}</p></div>
            </div>
            <table className="w-full text-table">
              <thead><tr className="border-b border-line text-caption text-fg-muted"><th className="py-2 text-left font-medium">Item</th><th className="py-2 text-right font-medium">Qty</th><th className="py-2 text-right font-medium">Amount</th></tr></thead>
              <tbody>{i.lines.map((ln) => <tr key={ln.id} className="border-b border-line-subtle"><td className="py-2.5 text-fg">{ln.item}</td><td className="py-2.5 text-right">{ln.qty}</td><td className="py-2.5 text-right tabular-nums">{naira((ln.qty ?? 0) * (ln.rate ?? 0))}</td></tr>)}</tbody>
            </table>
            <div className="ml-auto flex w-popover max-w-full flex-col gap-1.5 text-table">
              <p className="flex justify-between"><span className="text-fg-muted">Subtotal</span><span>{naira(sub)}</span></p>
              <p className="flex justify-between"><span className="text-fg-muted">VAT 7.5%</span><span>{naira(sub * 0.075)}</span></p>
              {i.paid > 0 && <p className="flex justify-between"><span className="text-fg-muted">Paid</span><span>−{naira(i.paid)}</span></p>}
              <p className="flex justify-between border-t border-line pt-2 text-md font-semibold text-fg"><span>Balance due</span><span>{naira(i.status === 'void' ? 0 : bal)}</span></p>
            </div>
          </div>
        </Card>
        <Stack className="[&>*]:flex-none">
          <Card title="Balance due">
            <p className={i.status === 'overdue' ? 'text-2xl font-heading tracking-tight text-rose-ink' : 'text-2xl font-heading tracking-tight text-fg'}>{naira(i.status === 'void' ? 0 : bal)}</p>
            <p className="text-caption text-fg-muted">{i.status === 'paid' ? 'Paid in full' : i.late ?? (i.due === '—' ? 'Draft' : `Due ${i.due}`)} · of {naira(i.amount)}</p>
            <BreakdownBar className="mt-3" segments={[{ label: 'Paid', value: i.paid || 0.0001, color: 'green', display: short(i.paid) }, { label: 'Due', value: bal || 0.0001, color: i.status === 'overdue' ? 'rose' : 'chart-2', display: short(bal) }]} />
          </Card>
          <Card title="Customer" actions={<CardLink onClick={onCustomer}>View</CardLink>}>
            <ListItem leading={<Avatar name={i.customer} size="lg" />} title={i.customer} subtitle={customer?.email} />
            <DescriptionList className="mt-2" items={[{ label: 'Open balance', value: short(customer?.outstanding ?? 0) }, { label: 'Payment terms', value: 'Net 30' }, { label: 'Avg. days to pay', value: '34 days' }]} />
          </Card>
          <Card title="Activity">
            <ActivityTimeline events={[...events, ...baseEvents(i)]} />
          </Card>
        </Stack>
      </Grid>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Customers: every kind of panel and popup, opened from the page
 * ---------------------------------------------------------------------------------------------- */

function Customers({ first, rows, flash, active, onOpen, onEdit, onNew, onQuickAdd, onInvoice, onDelete }: {
  first: boolean; rows: Cust[]; flash: string[]; active?: string;
  onOpen: (id: string) => void; onEdit: (id: string) => void; onNew: () => void; onQuickAdd: () => void; onInvoice: (name: string) => void; onDelete: (ids: string[]) => void;
}) {
  const toast = useToast();
  const [tab, setTab] = useState('all');
  const [view, setView] = useState('list');
  const [q, setQ] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [where, setWhere] = useState<string[]>([]);
  const [pendingWhere, setPendingWhere] = useState<string[]>([]);
  const [type, setType] = useState('');
  const [pendingType, setPendingType] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const [visible, setVisible] = useState(['name', 'id', 'outstanding', 'overdue', 'status']);
  const shown = rows.filter((r) => (tab === 'all' || r.status === tab) && (!overdueOnly || r.overdue > 0) && (!where.length || where.includes(r.state)) && (!type || r.type === type) && (!q || `${r.name} ${r.email} ${r.id}`.toLowerCase().includes(q.toLowerCase())));
  const all: Column<Cust>[] = [
    { key: 'name', header: 'Customer', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.email} /> },
    { key: 'id', header: 'ID' },
    { key: 'phone', header: 'Phone', render: (r) => (r.phone ? `+234 ${r.phone}` : '—') },
    { key: 'state', header: 'State' },
    { key: 'outstanding', header: 'Outstanding', align: 'right', render: (r) => <span className="font-medium text-fg">{naira(r.outstanding)}</span> },
    { key: 'overdue', header: 'Overdue', align: 'right', render: (r) => <span className={r.overdue ? 'text-rose-ink' : 'text-fg-faint'}>{naira(r.overdue)}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={custStatus[r.status][0]}>{custStatus[r.status][1]}</StatusPill> },
  ];
  const actions = (r: Cust) => (
    <ActionMenu label={`Actions for ${r.name}`} items={[
      { label: 'View', icon: <EyeIcon />, onSelect: () => onOpen(r.id) },
      { label: 'Edit', icon: <EditIcon />, onSelect: () => onEdit(r.id) },
      { label: 'New invoice', icon: <PenIcon />, onSelect: () => onInvoice(r.name) },
      { label: 'Delete', icon: <TrashIcon />, tone: 'danger', onSelect: () => onDelete([r.id]) },
    ]} />
  );
  const filters = where.length + (type ? 1 : 0);
  return (
    <View id={CUSTOMERS} skeleton={first ? undefined : <SkeletonList headers={['Customer', 'ID', 'Outstanding', 'Overdue', 'Status']} />}>
      <PageHeader
        title="Customers"
        description="People and companies you sell to"
        actions={<><Button variant="secondary" leadingIcon={<PlusIcon />} onClick={onQuickAdd}>Quick add</Button><Button leadingIcon={<PlusIcon />} onClick={onNew}>New customer</Button></>}
      />
      <TableCard
        tabs={<Tabs value={tab} onChange={(t) => { setTab(t); setSel([]); }} items={[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'hold', label: 'On hold' }, { id: 'inactive', label: 'Inactive' }]} />}
        toolbar={
          <TableToolbar
            start={<>
              <SearchInput placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
              <FilterChip label="Balance" value={overdueOnly ? 'Overdue' : undefined} onClick={() => setOverdueOnly(true)} onClear={overdueOnly ? () => setOverdueOnly(false) : undefined} />
              <FilterPopover count={filters} onApply={() => { setWhere(pendingWhere); setType(pendingType); }} onClear={() => { setWhere([]); setPendingWhere([]); setType(''); setPendingType(''); }}>
                <MultiSelect label="State" value={pendingWhere} onChange={setPendingWhere} options={states} placeholder="Any state" />
                <Select label="Customer type" value={pendingType} onChange={setPendingType} placeholder="Any type" options={[{ value: 'business', label: 'Business' }, { value: 'individual', label: 'Individual' }]} />
              </FilterPopover>
            </>}
            end={<>
              {view === 'list' && <ColumnCustomizer columns={all.map((c) => ({ key: c.key as string, label: c.header as string, locked: c.key === 'name' }))} visible={visible} onApply={({ visible: v }) => setVisible(v)} />}
              <Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Download ready', description: `${shown.length} customers · CSV` })}>Download</Button>
              <ViewToggle aria-label="Customers view" value={view} onChange={setView} options={[{ value: 'list', label: 'List view', icon: <ListIcon /> }, { value: 'grid', label: 'Card view', icon: <GridIcon /> }]} />
            </>}
          />
        }
        bulkBar={sel.length ? <BulkBar count={sel.length} onClear={() => setSel([])} actions={<><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => { toast({ title: 'Download ready', description: `${sel.length} customers · CSV` }); setSel([]); }}>Download</Button><Button size="sm" variant="destructive" leadingIcon={<TrashIcon />} onClick={() => { onDelete(sel); setSel([]); }}>Delete</Button></>} /> : undefined}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={128} noun="customers" />}
      >
        {view === 'list' ? (
          <Table
            columns={all.filter((c) => visible.includes(c.key as string))}
            rows={shown}
            rowKey={(r) => r.id}
            selectable
            selected={sel}
            onSelectedChange={setSel}
            activeKey={active}
            flashKeys={flash}
            onRowClick={(r) => onOpen(r.id)}
            rowActions={actions}
            empty={<EmptyState icon={<SearchIcon />} title="No customers match" description="Try another tab or clear the search and filters." />}
          />
        ) : (
          <div className="grid animate-fade-in grid-cols-1 gap-2.5 px-3.5 pb-3.5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((r) => (
              <button key={r.id} type="button" onClick={() => onOpen(r.id)} className={`flex flex-col gap-3 rounded-xl border p-3.5 text-left transition-colors hover:border-line-strong focus-visible:shadow-focus focus-visible:outline-hidden ${active === r.id ? 'border-brand' : 'border-line'} ${flash.includes(r.id) ? 'animate-row-flash' : ''}`}>
                <span className="flex items-center justify-between gap-2"><AvatarLabel name={r.name} meta={r.email} /><StatusPill kind={custStatus[r.status][0]}>{custStatus[r.status][1]}</StatusPill></span>
                <span className="grid grid-cols-2 gap-2 rounded-lg bg-surface-page px-2.5 py-2 text-caption">
                  <span><span className="block text-fg-muted">Outstanding</span><span className="text-table font-semibold text-fg">{short(r.outstanding)}</span></span>
                  <span><span className="block text-fg-muted">Overdue</span><span className={r.overdue ? 'text-table font-semibold text-rose-ink' : 'text-table text-fg-faint'}>{short(r.overdue)}</span></span>
                </span>
              </button>
            ))}
            {!shown.length && <div className="col-span-full"><EmptyState icon={<SearchIcon />} title="No customers match" description="Try another tab or clear the search and filters." /></div>}
          </div>
        )}
      </TableCard>
    </View>
  );
}

function CustomerPanel({ state, customer: c, nextId, invoices, onClose, onMode, onSave, onDelete, onInvoice, onOpenInvoice }: {
  state: CustPanel; customer?: Cust; nextId: string; invoices: Inv[];
  onClose: () => void; onMode: (m: 'view' | 'edit') => void; onSave: (c: Cust, isNew: boolean) => void; onDelete: (id: string) => void; onInvoice: (name: string) => void; onOpenInvoice: (id: string) => void;
}) {
  const mode = state?.mode;
  const blank: Cust = { id: nextId, name: '', contact: '', email: '', phone: '', state: '', type: 'business', since: 'Oct 2024', outstanding: 0, overdue: 0, status: 'active' };
  const formKey = `${mode}-${c?.id ?? 'new'}`;
  const theirs = c ? invoices.filter((i) => i.customer === c.name) : [];
  const [busy, run] = useBusy();
  const [draft, setDraft] = useState<Cust>(blank);
  const [tried, setTried] = useState(false);
  const [lastKey, setLastKey] = useState('');
  if (state && formKey !== lastKey) { setLastKey(formKey); setDraft(mode === 'create' ? blank : c ?? blank); setTried(false); }
  const save = () => {
    setTried(true);
    if (!draft.name.trim()) return;
    run('save', () => onSave(draft, mode === 'create'));
  };
  const viewing = mode === 'view' && c;
  return (
    <SidePanel
      open={!!state && (mode === 'create' || !!c)}
      onClose={onClose}
      status={viewing ? <StatusPill kind={custStatus[c.status][0]}>{custStatus[c.status][1]}</StatusPill> : undefined}
      title={mode === 'create' ? 'New customer' : mode === 'edit' ? 'Edit customer' : c?.name ?? ''}
      meta={mode === 'create' ? nextId : mode === 'edit' ? `${c?.name} · ${c?.id}` : `${c?.id} · Customer since ${c?.since}`}
      headerActions={viewing ? <Button size="sm" variant="secondary" leadingIcon={<EditIcon />} onClick={() => onMode('edit')}>Edit</Button> : undefined}
      footerStart={viewing ? <Button variant="destructive" leadingIcon={<TrashIcon />} onClick={() => onDelete(c.id)}>Delete</Button> : undefined}
      footer={
        viewing
          ? <Button leadingIcon={<PenIcon />} onClick={() => onInvoice(c.name)}>New invoice</Button>
          : <><Button variant="destructive" onClick={() => (mode === 'edit' ? onMode('view') : onClose())}>Cancel</Button><Button leadingIcon={mode === 'create' ? <TickCircleIcon /> : <SaveIcon />} loading={busy === 'save'} onClick={save}>{mode === 'create' ? 'Save customer' : 'Save changes'}</Button></>
      }
    >
      {viewing ? (
        <div key="view" className="contents animate-fade-in">
          <PanelTiles items={[{ label: 'Outstanding', value: short(c.outstanding) }, { label: 'Overdue', value: short(c.overdue) }, { label: 'Invoices', value: String(theirs.length) }]} />
          <PanelSection title="Primary contact">
            <DescriptionList items={[{ label: 'Name', value: c.contact || '—' }, { label: 'Email', value: c.email || '—' }, { label: 'Phone', value: c.phone ? `+234 ${c.phone}` : '—' }]} />
          </PanelSection>
          <PanelSection title="Company">
            <DescriptionList items={[{ label: 'Type', value: c.type === 'business' ? 'Business' : 'Individual' }, { label: 'State', value: c.state || '—' }, { label: 'Payment terms', value: 'Net 30' }]} />
          </PanelSection>
          {theirs.length > 0 && (
            <PanelSection title="Recent invoices">
              <List>
                {theirs.slice(0, 4).map((i) => (
                  <ListItem key={i.id} onClick={() => onOpenInvoice(i.id)} leading={<IconBadge icon={<ReceiptIcon />} />} title={i.id} subtitle={`Issued ${i.date}`} trailing={<StatusPill kind={invStatus[i.status][0]}>{invStatus[i.status][1]}</StatusPill>} trailingMeta={naira(i.amount)} />
                ))}
              </List>
            </PanelSection>
          )}
        </div>
      ) : (
        <div key={formKey} className="contents animate-fade-in">
          <Accordion defaultOpen={['contact', 'company']}>
            <AccordionItem value="contact" title="Primary contact">
              <RadioGroup label="Customer type" direction="row" value={draft.type} onChange={(v) => setDraft({ ...draft, type: v as Cust['type'] })} options={[{ value: 'business', label: 'Business' }, { value: 'individual', label: 'Individual' }]} />
              <Input label={draft.type === 'business' ? 'Company name' : 'Full name'} required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} error={tried && !draft.name.trim() ? 'Enter a name' : undefined} />
              {draft.type === 'business' && <Input label="Contact person" value={draft.contact} onChange={(e) => setDraft({ ...draft, contact: e.target.value })} />}
              <Input label="Email" type="email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} />
              <PhoneInput label="Phone" value={draft.phone} onChange={(v) => setDraft({ ...draft, phone: v })} />
            </AccordionItem>
            <AccordionItem value="company" title="Address">
              <Input label="Street" defaultValue={c && mode === 'edit' ? '14 Adeola Odeku St' : undefined} />
              <Select label="State" options={states} value={draft.state} onChange={(v) => setDraft({ ...draft, state: v })} placeholder="Select state" />
            </AccordionItem>
            <AccordionItem value="opening" title="Opening balance" aside={<span className="text-caption text-fg-muted">Optional</span>}>
              <Select label="Receivable account" options={[{ value: '1200', label: 'Accounts receivable', meta: '1200' }]} value="1200" />
              <MoneyInput label="Amount owed today" />
            </AccordionItem>
          </Accordion>
        </div>
      )}
    </SidePanel>
  );
}

function QuickAddModal({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (name: string, email: string) => void }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const close = () => { setName(''); setEmail(''); setTried(false); onClose(); };
  return (
    <Modal
      open={open}
      onClose={close}
      title="Add customer"
      description="Add the basics now; fill in the rest from the customer’s panel."
      footer={<><Button variant="destructive" onClick={close}>Cancel</Button><Button leadingIcon={<TickCircleIcon />} onClick={() => { setTried(true); if (name.trim()) { onSave(name.trim(), email); setName(''); setEmail(''); setTried(false); } }}>Save customer</Button></>}
    >
      <div className="flex flex-col gap-3">
        <Input label="Customer name" required autoFocus value={name} onChange={(e) => setName(e.target.value)} error={tried && !name.trim() ? 'Enter a name' : undefined} />
        <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------------------------------------
 * New invoice (large panel with line items) and Receive payment (small panel)
 * ---------------------------------------------------------------------------------------------- */

function NewInvoicePanel({ open, preset, customers, nextId, onClose, onSave, onAddCustomer }: {
  open: boolean; preset?: string; customers: Cust[]; nextId: string;
  onClose: () => void; onSave: (d: { customer: string; due: string; lines: InvLine[] }, send: boolean) => void; onAddCustomer: (pick: (name: string) => void) => void;
}) {
  const fresh = (): InvLine[] => [{ id: '1', item: '', qty: 1, rate: undefined }];
  const [customer, setCustomer] = useState('');
  const [date, setDate] = useState<string | undefined>('2024-10-24');
  const [due, setDue] = useState<string | undefined>('2024-11-23');
  const [rows, setRows] = useState<InvLine[]>(fresh);
  const [tried, setTried] = useState(false);
  const [busy, run] = useBusy();
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) { setCustomer(preset ?? ''); setRows(preset ? [{ id: '1', item: 'Consulting — November', qty: 10, rate: 85000 }] : fresh()); setTried(false); }
  }
  const amount = (r: InvLine) => (r.qty ?? 0) * (r.rate ?? 0);
  const sub = rows.reduce((s, r) => s + amount(r), 0);
  const valid = customer && sub > 0;
  const save = (send: boolean) => {
    setTried(true);
    if (!valid) return;
    const d = due ? new Date(`${due}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '—';
    run(send ? 'send' : 'draft', () => onSave({ customer, due: d, lines: rows.filter((r) => amount(r) > 0).map((r) => ({ ...r, item: r.item || 'Services' })) }, send));
  };
  return (
    <SidePanel
      open={open}
      onClose={onClose}
      size="lg"
      title="New invoice"
      meta={nextId}
      footerStart={<Button variant="tertiary" loading={busy === 'draft'} onClick={() => save(false)}>Save as draft</Button>}
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button leadingIcon={<SendIcon />} loading={busy === 'send'} onClick={() => save(true)}>Save and send</Button></>}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Select
          label="Customer" required searchable value={customer} onChange={setCustomer} placeholder="Choose a customer"
          options={customers.map((c) => ({ value: c.name, label: c.name, meta: c.id }))}
          onAddNew={() => onAddCustomer((n) => setCustomer(n))} addNewLabel="Add new customer"
          error={tried && !customer ? 'Choose who you’re billing' : undefined}
        />
        <Input label="Invoice number" value={nextId} readOnly hint="Numbered automatically" />
        <DatePicker label="Invoice date" required value={date} onChange={setDate} />
        <DatePicker label="Due date" value={due} onChange={setDue} hint="Net 30" />
      </div>
      <PanelSection title="Items">
        <LineItems<InvLine>
          rows={rows}
          onChange={setRows}
          newRow={() => ({ id: String(Date.now()), item: '', qty: 1 })}
          columns={[
            { key: 'item', label: 'Item', placeholder: 'Describe the work or product' },
            { key: 'qty', label: 'Qty', type: 'number', width: '64px' },
            { key: 'rate', label: 'Rate (₦)', type: 'money', width: '120px' },
            { key: 'id', label: 'Amount (₦)', type: 'computed', width: '120px', compute: (r) => amount(r).toLocaleString('en-NG', { minimumFractionDigits: 2 }) },
          ]}
          totals={[{ label: 'Subtotal', value: naira(sub) }, { label: 'VAT (7.5%)', value: naira(sub * 0.075) }, { label: 'Total', value: naira(sub * 1.075) }]}
        />
        {tried && sub <= 0 && <p className="text-caption text-danger">Add at least one line with a rate.</p>}
      </PanelSection>
      <Textarea label="Note to customer" placeholder="Shown on the invoice" rows={2} />
    </SidePanel>
  );
}

function PaymentPanel({ inv: i, onClose, onSave }: { inv?: Inv; onClose: () => void; onSave: (amount: number, method: string) => void }) {
  const [amount, setAmount] = useState<number | undefined>();
  const [date, setDate] = useState<string | undefined>('2024-10-24');
  const [method, setMethod] = useState('Bank transfer');
  const [busy, run] = useBusy();
  const [forId, setForId] = useState<string | undefined>();
  if (i?.id !== forId) { setForId(i?.id); if (i) setAmount(Math.round(balance(i))); }
  const bal = i ? Math.round(balance(i)) : 0;
  const error = amount === undefined || amount <= 0 ? 'Enter the amount received' : amount > bal ? `More than the balance of ${naira(bal)}` : undefined;
  const [tried, setTried] = useState(false);
  return (
    <SidePanel
      open={!!i}
      onClose={() => { setTried(false); onClose(); }}
      size="sm"
      title="Receive payment"
      meta={i ? `${i.id} · ${i.customer}` : ''}
      footer={<><Button variant="destructive" onClick={() => { setTried(false); onClose(); }}>Cancel</Button><Button leadingIcon={<TickCircleIcon />} loading={busy === 'pay'} onClick={() => { setTried(true); if (!error) run('pay', () => { setTried(false); onSave(amount!, method); }); }}>Record payment</Button></>}
    >
      {i && (
        <>
          <PanelTiles items={[{ label: 'Invoice total', value: short(i.amount) }, { label: 'Paid', value: short(i.paid) }, { label: 'Balance', value: short(bal) }]} />
          <MoneyInput label="Amount received" required value={amount} onChange={setAmount} error={tried ? error : undefined} hint={!tried || !error ? (amount && amount < bal ? `${naira(bal - amount)} will stay open` : 'Pays the invoice in full') : undefined} />
          <DatePicker label="Payment date" required value={date} onChange={setDate} />
          <Select label="Method" value={method} onChange={setMethod} options={['Bank transfer', 'Card', 'POS', 'Cash', 'Cheque'].map((m) => ({ value: m, label: m }))} />
          <Select label="Deposit to" value="gtb" options={[{ value: 'gtb', label: 'GTBank ••4821', meta: '1010' }, { value: 'access', label: 'Access ••0937', meta: '1011' }]} />
          <Input label="Reference" placeholder="e.g. bank transfer reference" />
        </>
      )}
    </SidePanel>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Stories
 * ---------------------------------------------------------------------------------------------- */

type Story = StoryObj<{ start: string }>;
const render: Story['render'] = ({ start }) => <ToastProvider><SalesApp key={start} start={start} /></ToastProvider>;
const argTypes: Story['argTypes'] = {
  start: { name: 'Opens on', control: 'inline-radio', options: [OVERVIEW, INVOICES, CUSTOMERS], labels: { [OVERVIEW]: 'Overview', [INVOICES]: 'Invoices', [CUSTOMERS]: 'Customers' } as Record<string, string> },
};

export const Sales: Story = { name: 'Sales', args: { start: OVERVIEW }, argTypes, render };
export const SalesPhone: Story = { ...Sales, name: 'Sales · phone', parameters: { ...onPhone } };

