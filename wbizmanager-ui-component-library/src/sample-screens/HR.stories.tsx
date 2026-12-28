import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { View, TabPanel, NotInSample, crumbsFor, useFlash, useBusy, useReplayEntrances, SkeletonDashboard, SkeletonList, SkeletonHeader, SkeletonTable } from './flow';
import { Grid, Stack } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { DetailHeader } from '../components/DetailHeader/DetailHeader';
import { PageTabs, Tabs } from '../components/Tabs/Tabs';
import { Card, CardLink } from '../components/Card/Card';
import { StatCard } from '../components/StatCard/StatCard';
import { Button } from '../components/Button/Button';
import { Avatar, AvatarLabel } from '../components/Avatar/Avatar';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { Tag } from '../components/Tag/Tag';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { ProgressBar } from '../components/ProgressBar/ProgressBar';
import { DayStrip, type Day } from '../components/Charts/DayStrip';
import { BarChart } from '../components/Charts/BarChart';
import { Legend } from '../components/Legend/Legend';
import { DocumentTile } from '../components/DocumentTile/DocumentTile';
import { type ActivityEvent } from '../components/Timeline/Timeline';
import { List, ListItem } from '../components/ListItem/ListItem';
import { Select } from '../components/Select/Select';
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { Callout } from '../components/Callout/Callout';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Heading } from '../components/Typography/Typography';
import { RingProgress } from '../components/RingProgress/RingProgress';
import { LineChart } from '../components/Charts/LineChart';
import { CalendarStrip } from '../components/CalendarStrip/CalendarStrip';
import { LinkTile } from '../components/LinkTile/LinkTile';
import { Meter } from '../components/Meter/Meter';
import { OrgNavigator } from '../components/OrgNavigator/OrgNavigator';
import { org, orgTop, orgFilters, orgMatch, orgCount, type OrgFilter } from './org-data';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { SidePanel, PanelSection, PanelTiles } from '../components/SidePanel/SidePanel';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../components/Modal/Modal';
import { Input, Textarea } from '../components/Input/Input';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { SkeletonCard } from '../components/Skeleton/Skeleton';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import type { Tone } from '../utils/tones';
import {
  ClockIcon, DownloadIcon, EditIcon, EyeIcon, MailIcon, PlaneIcon, TickCircleIcon, UserCheckIcon, UsersIcon, WarningIcon,
  AwardIcon, ChevronLeftIcon, ChevronRightIcon, TrashIcon, BriefcaseIcon, SearchIcon, UploadIcon, PlusIcon, SaveIcon, CalendarIcon,
  GiftIcon, ClipboardCheckIcon, ClipboardListIcon, LockIcon, CalendarDaysIcon, TargetIcon, TrainingIcon, BookIcon, BanknoteIcon, CoinIcon, ReceiptIcon, RefreshIcon, UserIcon,
  LaptopIcon, LayersIcon, BarChartIcon, BoxIcon, TrendUpIcon, CalculatorIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/HR', parameters: { layout: 'fullscreen' } };
export default meta;

/*
 * One interactive screen for HR. Ada Okafor is the HR admin; it's Thursday 24 October 2024.
 * Overview, Employee records, Attendance Management and Timesheets are real pages (menu or links);
 * an employee opens their profile, with its own tabs. Everything is live: approve or decline
 * requests, open and edit a day's attendance, approve or query timesheets one by one or all at
 * once, move between weeks, upload documents, request leave, deactivate someone.
 */

const OVERVIEW = 'human-resources/overview';
const EMPLOYEES = 'human-resources/employee-records';
const ATTENDANCE = 'human-resources/attendance-management';
const TIMESHEETS = 'human-resources/timesheets';
const COVERED = [OVERVIEW, EMPLOYEES, ATTENDANCE, TIMESHEETS];

/* ------------------------------------------------------------------------------------------------
 * Data
 * ---------------------------------------------------------------------------------------------- */

interface Emp { id: string; name: string; role: string; dept: string; email: string; phone: string; joined: string; manager: string; status: 'active' | 'leave' | 'inactive' }
const initialPeople: Emp[] = [
  { id: 'EMP-0142', name: 'Tobi Adeyemi', role: 'Senior Product Designer', dept: 'Engineering', email: 'tobi.adeyemi@wragby.com', phone: '803 555 0142', joined: '3 Feb 2021', manager: 'Ada Okafor', status: 'active' },
  { id: 'EMP-0118', name: 'Chioma Eze', role: 'Accountant', dept: 'Finance', email: 'chioma.eze@wragby.com', phone: '810 555 0139', joined: '14 Jun 2020', manager: 'Ada Okafor', status: 'active' },
  { id: 'EMP-0097', name: 'Kunle Bello', role: 'HR Business Partner', dept: 'HR', email: 'kunle.bello@wragby.com', phone: '802 555 0197', joined: '28 Oct 2019', manager: 'Ada Okafor', status: 'active' },
  { id: 'EMP-0131', name: 'Halima Musa', role: 'Account Executive', dept: 'Sales', email: 'halima.musa@wragby.com', phone: '806 555 0131', joined: '2 Mar 2021', manager: 'Femi Ade', status: 'leave' },
  { id: 'EMP-0156', name: 'Emeka Obi', role: 'Operations Officer', dept: 'Operations', email: 'emeka.obi@wragby.com', phone: '809 555 0156', joined: '9 Jan 2022', manager: 'Ngozi Okeke', status: 'active' },
  { id: 'EMP-0163', name: 'Grace Nwosu', role: 'Front-end Engineer', dept: 'Engineering', email: 'grace.nwosu@wragby.com', phone: '817 555 0163', joined: '22 Aug 2022', manager: 'Tobi Adeyemi', status: 'active' },
  { id: 'EMP-0088', name: 'Femi Ade', role: 'Sales Manager', dept: 'Sales', email: 'femi.ade@wragby.com', phone: '805 555 0188', joined: '1 Apr 2019', manager: 'Ada Okafor', status: 'leave' },
];
const empStatus: Record<Emp['status'], [StatusKind, string]> = { active: ['success', 'Active'], leave: ['violet', 'On leave'], inactive: ['neutral', 'Inactive'] };

type AttKind = 'present' | 'late' | 'leave' | 'absent';
interface AttRow { name: string; dept: string; in: string; out: string; hours: string; kind: AttKind; note?: [Tone, string] }
const attKind: Record<AttKind, [StatusKind, string]> = { present: ['success', 'Present'], late: ['warning', 'Late'], leave: ['violet', 'On leave'], absent: ['danger', 'Absent'] };
const initialAttendance: AttRow[] = [
  { name: 'Tobi Adeyemi', dept: 'Engineering', in: '08:47', out: '—', hours: '6h 12m', kind: 'present' },
  { name: 'Chioma Eze', dept: 'Finance', in: '09:24', out: '—', hours: '5h 35m', kind: 'late', note: ['amber', 'Late 24m'] },
  { name: 'Kunle Bello', dept: 'HR', in: '08:30', out: '—', hours: '6h 29m', kind: 'present' },
  { name: 'Halima Musa', dept: 'Sales', in: '—', out: '—', hours: '—', kind: 'leave', note: ['sky', 'Annual leave'] },
  { name: 'Emeka Obi', dept: 'Operations', in: '—', out: '—', hours: '—', kind: 'absent' },
  { name: 'Grace Nwosu', dept: 'Engineering', in: '08:58', out: '—', hours: '6h 01m', kind: 'present' },
  { name: 'Femi Ade', dept: 'Sales', in: '—', out: '—', hours: '—', kind: 'leave', note: ['rose', 'Sick leave'] },
];

type Cell = { h: string; tag?: [Tone, string] } | null;
type TsStatus = 'draft' | 'submitted' | 'approved' | 'queried';
const tsStatus: Record<TsStatus, [StatusKind, string]> = { draft: ['neutral', 'Draft'], submitted: ['warning', 'Submitted'], approved: ['success', 'Approved'], queried: ['danger', 'Queried'] };
interface Ts { name: string; dept: string; cells: Cell[]; total: string; status: TsStatus; query?: string }
const weekOf = (w: number) => (w === 0 ? { label: 'Week of 21–25 October 2024', days: ['Mon 21', 'Tue 22', 'Wed 23', 'Thu 24', 'Fri 25'] } : { label: 'Week of 14–18 October 2024', days: ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18'] });
const initialSheets: Ts[][] = [
  [
    { name: 'Tobi Adeyemi', dept: 'Engineering', cells: [{ h: '8h 05m' }, { h: '9h 40m', tag: ['violet', 'OT 1h40'] }, { h: '7h 36m', tag: ['amber', 'Late'] }, { h: '8h 12m' }, { h: '—', tag: ['sky', 'Leave'] }], total: '33h 33m', status: 'approved' },
    { name: 'Chioma Eze', dept: 'Finance', cells: [{ h: '8h 00m' }, { h: '8h 10m' }, { h: '8h 02m' }, { h: '7h 20m', tag: ['amber', 'Late'] }, { h: '8h 00m' }], total: '39h 32m', status: 'submitted' },
    { name: 'Kunle Bello', dept: 'HR', cells: [{ h: '8h 30m' }, { h: '8h 15m' }, { h: '10h 05m', tag: ['violet', 'OT 2h05'] }, { h: '8h 00m' }, { h: '8h 10m' }], total: '43h 00m', status: 'submitted' },
    { name: 'Emeka Obi', dept: 'Operations', cells: [{ h: '8h 00m' }, { h: '—', tag: ['rose', 'Absent'] }, { h: '8h 04m' }, { h: '8h 00m' }, { h: '7h 58m' }], total: '32h 02m', status: 'queried', query: 'Tuesday is missing. Was this leave?' },
    { name: 'Grace Nwosu', dept: 'Engineering', cells: [{ h: '8h 11m' }, { h: '8h 00m' }, { h: '8h 25m' }, { h: '8h 06m' }, null], total: '32h 42m', status: 'draft' },
  ],
  [
    { name: 'Tobi Adeyemi', dept: 'Engineering', cells: [{ h: '8h 02m' }, { h: '8h 10m' }, { h: '8h 00m' }, { h: '8h 20m' }, { h: '8h 05m' }], total: '40h 37m', status: 'approved' },
    { name: 'Chioma Eze', dept: 'Finance', cells: [{ h: '8h 00m' }, { h: '8h 00m' }, { h: '9h 15m', tag: ['violet', 'OT 1h15'] }, { h: '8h 00m' }, { h: '8h 00m' }], total: '41h 15m', status: 'approved' },
    { name: 'Kunle Bello', dept: 'HR', cells: [{ h: '8h 12m' }, { h: '8h 00m' }, { h: '8h 00m' }, { h: '8h 05m' }, { h: '8h 00m' }], total: '40h 17m', status: 'approved' },
    { name: 'Emeka Obi', dept: 'Operations', cells: [{ h: '7h 40m', tag: ['amber', 'Late'] }, { h: '8h 00m' }, { h: '8h 00m' }, { h: '8h 00m' }, { h: '8h 00m' }], total: '39h 40m', status: 'approved' },
    { name: 'Grace Nwosu', dept: 'Engineering', cells: [{ h: '8h 00m' }, { h: '8h 00m' }, { h: '8h 10m' }, { h: '8h 00m' }, { h: '8h 00m' }], total: '40h 10m', status: 'approved' },
  ],
];

interface Approval { id: string; name: string; what: string }
const initialApprovals: Approval[] = [
  { id: 'a1', name: 'Tobi Adeyemi', what: 'Annual leave · 4–8 Jan' },
  { id: 'a2', name: 'Chioma Eze', what: 'Expense claim · ₦48,000' },
  { id: 'a3', name: 'Grace Nwosu', what: 'Annual leave · 22–23 Jan' },
];

/* ------------------------------------------------------------------------------------------------
 * The screen
 * ---------------------------------------------------------------------------------------------- */

function HRApp({ start = OVERVIEW }: { start?: string }) {
  useReplayEntrances();
  const toast = useToast();
  const [view, setView] = useState(start);
  const [person, setPerson] = useState<string | null>(null);
  const [people, setPeople] = useState(initialPeople);
  const [approvals, setApprovals] = useState(initialApprovals);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [sheets, setSheets] = useState(initialSheets);
  const [attTab, setAttTab] = useState('today');
  const [editing, setEditing] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState<string | null>(null);
  const [querying, setQuerying] = useState<string | null>(null);
  const [week, setWeek] = useState(0);
  const [confirmAll, setConfirmAll] = useState(false);
  const [deactivate, setDeactivate] = useState<string | null>(null);
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [attFlash, flashAtt] = useFlash();
  const [tsFlash, flashTs] = useFlash();
  const [empFlash, flashEmp] = useFlash();

  const go = (id: string) => { setPerson(null); setView(id); };
  const openPerson = (name: string) => { const e = people.find((p) => p.name === name); if (e) { setView(EMPLOYEES); setPerson(e.id); } };
  const log = (e: ActivityEvent) => setEvents((l) => [e, ...l]);

  const decide = (a: Approval, ok: boolean) => {
    setApprovals((l) => l.filter((x) => x.id !== a.id));
    log({ icon: ok ? <TickCircleIcon /> : <WarningIcon />, tone: ok ? 'green' : 'rose', title: `${ok ? 'Approved' : 'Declined'}: ${a.name}`, meta: a.what, time: 'Just now' });
    toast({ title: `${a.what.split(' · ')[0]} ${ok ? 'approved' : 'declined'}`, description: `${a.name} has been told.`, action: { label: 'Undo', onClick: () => setApprovals((l) => [a, ...l]) } });
  };
  const setSheet = (name: string, p: Partial<Ts>) => setSheets((all) => all.map((w, i) => (i === week ? w.map((t) => (t.name === name ? { ...t, ...p } : t)) : w)));
  const approveSheets = (names: string[]) => {
    names.forEach((n) => setSheet(n, { status: 'approved', query: undefined }));
    flashTs(...names);
    toast({ title: names.length === 1 ? `${names[0]}’s timesheet approved` : `${names.length} timesheets approved`, description: 'Locked and sent to the November pay run' });
  };

  const emp = person ? people.find((p) => p.id === person) : undefined;
  const sheetRows = sheets[week];
  const crumbs = emp ? crumbsFor(EMPLOYEES, go, { label: emp.name }) : crumbsFor(view);

  return (
    <Screen page={view} crumbs={crumbs} onNavigate={go} search="Search people">
      {view === OVERVIEW && (
        <Overview
          first={start === OVERVIEW} approvals={approvals} events={events}
          onDecide={decide} onGo={go} onPerson={openPerson} onAttendance={(t) => { setAttTab(t); go(ATTENDANCE); }}
        />
      )}
      {view === EMPLOYEES && !emp && <Employees first={start === EMPLOYEES} rows={people} flash={empFlash} onOpen={(id) => setPerson(id)} onDeactivate={setDeactivate} />}
      {view === EMPLOYEES && emp && (
        <Profile
          key={emp.id} emp={emp} onBack={() => setPerson(null)}
          onDeactivate={() => setDeactivate(emp.id)}
          onTimesheet={() => go(TIMESHEETS)}
        />
      )}
      {view === ATTENDANCE && (
        <Attendance
          rows={attendance} tab={attTab} setTab={setAttTab} flash={attFlash}
          onOpen={setEditing} onPerson={openPerson}
          onRemind={(n) => toast({ title: `Reminder sent to ${n}`, description: 'By SMS and email' })}
        />
      )}
      {view === TIMESHEETS && (
        <Timesheets
          rows={sheetRows} week={week} setWeek={setWeek} flash={tsFlash} active={sheetOpen ?? undefined}
          onOpen={setSheetOpen} onApprove={approveSheets} onQuery={setQuerying} onApproveAll={() => setConfirmAll(true)}
          onExport={(n) => toast({ title: 'Download ready', description: `${n} timesheets · CSV` })}
        />
      )}
      {!COVERED.includes(view) && <NotInSample id={view} covered={COVERED} onGo={go} />}

      <AttendanceEntry
        row={attendance.find((r) => r.name === editing)}
        onClose={() => setEditing(null)}
        onSave={(r) => {
          setAttendance((l) => l.map((x) => (x.name === r.name ? r : x)));
          flashAtt(r.name);
          setEditing(null);
          toast({ title: `${r.name}’s entry updated`, description: 'The change is logged in their history.' });
        }}
        onPerson={(n) => { setEditing(null); openPerson(n); }}
      />
      <TimesheetPanel
        ts={sheetRows.find((t) => t.name === sheetOpen)} days={weekOf(week).days}
        onClose={() => setSheetOpen(null)}
        onApprove={(n) => { approveSheets([n]); setSheetOpen(null); }}
        onQuery={(n) => setQuerying(n)}
      />
      <QueryModal
        name={querying}
        onClose={() => setQuerying(null)}
        onSend={(q) => {
          setSheet(querying!, { status: 'queried', query: q });
          flashTs(querying!);
          toast({ title: `Query sent to ${querying}`, description: q });
          setQuerying(null);
          setSheetOpen(null);
        }}
      />
      <ConfirmDialog
        open={confirmAll}
        onClose={() => setConfirmAll(false)}
        onConfirm={() => { setConfirmAll(false); approveSheets(sheetRows.filter((t) => t.status === 'submitted').map((t) => t.name)); }}
        title={`Approve ${sheetRows.filter((t) => t.status === 'submitted').length} submitted timesheets?`}
        description="They lock once approved and feed the November pay run. Queried and draft timesheets aren’t included."
        confirmLabel="Approve all"
      />
      <ConfirmDialog
        open={!!deactivate}
        onClose={() => setDeactivate(null)}
        onConfirm={() => {
          const e = people.find((p) => p.id === deactivate)!;
          setPeople((l) => l.map((p) => (p.id === e.id ? { ...p, status: 'inactive' } : p)));
          flashEmp(e.id);
          setDeactivate(null);
          toast({ title: `${e.name} deactivated`, description: 'They can no longer sign in. Their records are kept.', action: { label: 'Undo', onClick: () => setPeople((l) => l.map((p) => (p.id === e.id ? { ...p, status: e.status } : p))) } });
        }}
        tone="danger"
        title={`Deactivate ${people.find((p) => p.id === deactivate)?.name ?? ''}?`}
        description="They lose access straight away and drop off future pay runs. Their records, payslips and documents are kept."
        confirmLabel="Deactivate"
        cancelLabel="Keep active"
      />
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Overview
 * ---------------------------------------------------------------------------------------------- */

/* Today is Monday 28 December 2026 (Boxing Day holiday, moved from Saturday). */

/* Teams at a glance: one row per department, for the month picked. */
type TeamRow = { id: string; name: string; icon: JSX.Element; headcount: number; attendance: number; leave: number; overtime: number; payroll: [StatusKind, string] };
const teamIcons: Record<string, JSX.Element> = { Engineering: <LaptopIcon />, 'Product Management': <LayersIcon />, Data: <BarChartIcon />, Operations: <BoxIcon />, 'Corporate Sales': <TrendUpIcon />, Finance: <CalculatorIcon />, HR: <UsersIcon /> };
const teamMonths: Record<string, Record<string, [number, number, [StatusKind, string]]>> = {
  dec: { Engineering: [94, 212, ['warning', 'In review']], 'Product Management': [91, 64, ['warning', 'In review']], Data: [98, 6, ['success', 'Approved']], Operations: [78, 18, ['info', 'Draft']], 'Corporate Sales': [85, 0, ['info', 'Draft']], Finance: [97, 4, ['success', 'Approved']], HR: [99, 2, ['success', 'Approved']] },
  nov: { Engineering: [96, 188, ['success', 'Approved']], 'Product Management': [93, 52, ['success', 'Approved']], Data: [97, 4, ['success', 'Approved']], Operations: [88, 22, ['success', 'Approved']], 'Corporate Sales': [92, 0, ['success', 'Approved']], Finance: [98, 6, ['success', 'Approved']], HR: [97, 0, ['success', 'Approved']] },
};
const teamRows = (month: string): TeamRow[] => [...new Set(org.map((p) => p.group))].map((g) => {
  const people = org.filter((p) => p.group === g);
  const [attendance, overtime, payroll] = teamMonths[month][g];
  return { id: g, name: g, icon: teamIcons[g], headcount: people.length, attendance, leave: month === 'dec' ? people.filter((p) => p.flags.includes('leave')).length : 0, overtime, payroll };
});

function TeamsAtAGlance({ onView }: { onView: (team: string) => void }) {
  const [q, setQ] = useState('');
  const [month, setMonth] = useState('dec');
  const rows = teamRows(month).filter((r) => r.name.toLowerCase().includes(q.toLowerCase()));
  const cols: Column<TeamRow>[] = [
    { key: 'name', header: 'Team', primary: true, render: (r) => <span className="flex items-center gap-2.5"><IconBadge icon={r.icon} /><span className="font-medium text-fg">{r.name}</span></span> },
    { key: 'headcount', header: 'Headcount', align: 'right' },
    { key: 'attendance', header: 'Attendance', align: 'center', render: (r) => <Meter value={r.attendance} aria-label={`${r.name} attendance`} /> },
    { key: 'leave', header: 'On leave', align: 'right' },
    { key: 'overtime', header: 'Overtime', align: 'right', render: (r) => `${r.overtime} h` },
    { key: 'status', header: 'Payroll', render: (r) => <StatusPill kind={r.payroll[0]}>{r.payroll[1]}</StatusPill> },
  ];
  return (
    <Stack>
      <Heading level={3}>Teams at a glance</Heading>
      <TableCard
        toolbar={<TableToolbar
          start={<SearchInput placeholder="Search teams" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-64" />}
          end={<Select size="sm" value={month} onChange={setMonth} options={[{ value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]} />}
        />}
        footer={<Pagination page={1} pageSize={Math.max(rows.length, 1)} total={rows.length} noun="teams" />}
      >
        <Table
          key={month}
          columns={cols}
          rows={rows}
          rowKey={(r) => r.id}
          selectable
          rowActions={(r) => <Button size="sm" variant="tertiary" onClick={() => onView(r.name)}>View</Button>}
          empty={<EmptyState title="No teams match" description={`Nothing called “${q}”.`} />}
        />
      </TableCard>
    </Stack>
  );
}

type EvKind = 'leave' | 'birthday' | 'anniversary' | 'probation';
const evMeta: Record<EvKind, { icon: JSX.Element; tone: Tone; label: string }> = {
  leave: { icon: <PlaneIcon />, tone: 'sky', label: 'On leave' },
  birthday: { icon: <GiftIcon />, tone: 'violet', label: 'Birthday' },
  anniversary: { icon: <AwardIcon />, tone: 'amber', label: 'Work anniversary' },
  probation: { icon: <ClipboardCheckIcon />, tone: 'green', label: 'Probation review' },
};
interface CalEvent { kind: EvKind; who: string; note: string }
interface CalDay { d: number; dow: string; month: string; weekend?: boolean; holiday?: string; events: CalEvent[] }
const mk = (start: number, month: string, days: number, startDow: number, events: Record<number, CalEvent[]>, holidays: Record<number, string> = {}, wrap?: { at: number; month: string }): CalDay[] =>
  Array.from({ length: 14 }, (_, i) => {
    let d = start + i; let m = month;
    if (d > days) { d -= days; m = wrap!.month; }
    const dow = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][(startDow + i) % 7];
    return { d, dow, month: m, weekend: dow === 'Sat' || dow === 'Sun', holiday: holidays[start + i], events: events[start + i] ?? [] };
  });
const femi: CalEvent = { kind: 'leave', who: 'Femi Ade', note: 'Annual leave · back 11 Jan' };
const chioma: CalEvent = { kind: 'leave', who: 'Chioma Eze', note: 'Annual leave · back 4 Jan' };
const calendars: Record<string, CalDay[]> = {
  next: mk(28, 'Dec', 31, 0, {
    28: [femi, chioma], 29: [femi, chioma, { kind: 'birthday', who: 'Halima Musa', note: 'Turns 31' }], 30: [femi, chioma], 31: [femi, chioma, { kind: 'birthday', who: 'Grace Nwosu', note: 'Birthday' }],
    32: [femi], 35: [femi, { kind: 'anniversary', who: 'Kunle Bello', note: '5 years at Wragby' }], 36: [femi], 37: [femi], 38: [femi, { kind: 'probation', who: 'Daniel Okon', note: 'Probation ends · review due' }], 39: [femi],
  }, { 28: 'Boxing Day', 32: 'New Year’s Day' }, { at: 31, month: 'Jan' }),
  after: mk(11, 'Jan', 31, 0, {
    13: [{ kind: 'birthday', who: 'Tobi Adeyemi', note: 'Birthday' }], 18: [{ kind: 'leave', who: 'Emeka Obi', note: 'Sick leave · 1 day' }], 20: [{ kind: 'anniversary', who: 'Chioma Eze', note: '6 years at Wragby' }],
    22: [{ kind: 'leave', who: 'Grace Nwosu', note: 'Annual leave · 22–23 Jan' }], 23: [{ kind: 'leave', who: 'Grace Nwosu', note: 'Annual leave · 22–23 Jan' }],
  }),
};

interface Attention { id: string; count: number; icon: JSX.Element; tone: Tone; title: string; detail: string; action: string; done: string }
const initialAttention: Attention[] = [
  { id: 'sup', count: 11, icon: <UsersIcon />, tone: 'amber', title: 'people have no working supervisor', detail: 'Their leave, expenses and appraisals can’t reach a manager. Engineering 7, Product 2, Sales 1, HR 1.', action: 'Assign', done: 'Supervisors assigned to 11 people' },
  { id: 'prob', count: 1, icon: <ClipboardCheckIcon />, tone: 'sky', title: 'probation ends in the next 14 days', detail: 'Daniel Okon · Engineering · ends Thu 7 Jan', action: 'Review', done: 'Probation review sent to Daniel’s manager' },
  { id: 'lock', count: 1, icon: <LockIcon />, tone: 'rose', title: 'person can’t sign in', detail: 'Emeka Obi · locked after 5 failed attempts', action: 'Unlock', done: 'Emeka Obi can sign in again' },
];

interface Module { name: string; desc: string; icon: JSX.Element; id?: string }
const moduleGroups: { name: string; desc: string; modules: Module[] }[] = [
  { name: 'Hire', desc: 'From the job description to a new starter’s first day', modules: [
    { name: 'Recruitment', desc: 'Job postings, candidates, interviews and offer letters', icon: <BriefcaseIcon />, id: 'human-resources/recruitment-management/dashboard' },
    { name: 'Onboarding', desc: 'New hire checklists and onboarding workflows', icon: <ClipboardListIcon />, id: 'human-resources/onboarding-management' },
  ] },
  { name: 'Manage people', desc: 'Records, time and time off', modules: [
    { name: 'Employee records', desc: 'Profiles, contracts, supervisors and documents', icon: <UsersIcon />, id: EMPLOYEES },
    { name: 'Attendance', desc: 'Clock-ins, geofences, overrides and team analytics', icon: <ClockIcon />, id: ATTENDANCE },
    { name: 'Timesheets', desc: 'Weekly hours, overtime and approvals', icon: <CalendarDaysIcon />, id: TIMESHEETS },
  ] },
  { name: 'Develop', desc: 'Appraisals, training and learning', modules: [
    { name: 'Performance', desc: 'Appraisal cycles, KPIs, peer reviews and improvement plans', icon: <TargetIcon />, id: 'human-resources/performance-management' },
    { name: 'Training', desc: 'Programmes, providers, budgets and requests', icon: <TrainingIcon />, id: 'human-resources/training-management/dashboard' },
    { name: 'Learning', desc: 'Online courses, assessments and certificates', icon: <BookIcon />, id: 'human-resources/learning-management/dashboard' },
  ] },
  { name: 'Pay', desc: 'Salaries, loans and expenses', modules: [
    { name: 'Payroll', desc: 'Salary setup, pay runs, payslips and approvals', icon: <BanknoteIcon />, id: 'human-resources/payroll-management/dashboard' },
    { name: 'Loans', desc: 'Loan products, requests and repayments', icon: <CoinIcon />, id: 'human-resources/loan-management/dashboard' },
    { name: 'Expenses', desc: 'Claims, cash advances and reimbursements', icon: <ReceiptIcon />, id: 'human-resources/expense-management/dashboard' },
  ] },
];


function Overview({ first, approvals, onDecide, onGo, onPerson, onAttendance }: {
  first: boolean; approvals: Approval[]; events: ActivityEvent[]; onDecide: (a: Approval, ok: boolean) => void; onGo: (id: string) => void; onPerson: (name: string) => void; onAttendance: (tab: string) => void;
}) {
  const toast = useToast();
  const [attention, setAttention] = useState(initialAttention);
  const [working, run] = useBusy();
  const [refreshing, refresh] = useBusy();
  const [range, setRange] = useState('next');
  const [day, setDay] = useState(0);
  const [orgF, setOrgF] = useState<OrgFilter>('nosup');
  const [cycle, setCycle] = useState('q4');
  const [modQ, setModQ] = useState('');
  const cal = calendars[range];
  const sel = cal[day];
  const orgTone = orgFilters.find((x) => x.value === orgF)!.tone;
  const ap = cycle === 'q4' ? { name: 'Q4 2026 appraisal', done: 9, of: 11, avg: '82%', cats: ['Oct', 'Nov', 'Dec'], vals: [71.2, 84.4, 79.8] } : { name: 'Q3 2026 appraisal', done: 10, of: 10, avg: '77%', cats: ['Jul', 'Aug', 'Sep'], vals: [74.1, 76.5, 78.9] };
  const groups = moduleGroups.map((g) => ({ ...g, modules: g.modules.filter((m) => `${m.name} ${m.desc}`.toLowerCase().includes(modQ.toLowerCase())) })).filter((g) => g.modules.length);

  return (
    <View id={OVERVIEW} skeleton={first ? undefined : <SkeletonDashboard />}>
      <PageHeader
        title="Overview"
        description="Monday, 28 December 2026 · figures from 08:03"
        actions={<>
          <Button variant="secondary" leadingIcon={<RefreshIcon />} loading={!!refreshing} onClick={() => refresh('r', () => toast({ title: 'Figures refreshed', description: 'As of just now' }))}>Refresh</Button>
          <Button variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Download ready', description: 'HR overview · Excel' })}>Download</Button>
          <ActionMenu variant="primary" label="Add" items={[
            { label: 'Employee', icon: <UserIcon />, onSelect: () => onGo(EMPLOYEES) },
            { label: 'Leave request', icon: <PlaneIcon />, onSelect: () => onAttendance('leave') },
            { label: 'Job posting', icon: <BriefcaseIcon />, onSelect: () => onGo('human-resources/recruitment-management/job-postings') },
          ]} />
        </>}
      />

      <Grid cols="4">
        <StatCard icon={<UsersIcon />} tone="violet" label="Employees" value="53" trend={{ value: '12', direction: 'up', label: 'since 29 Sep' }} spark={[41, 43, 44, 47, 50, 53]} onClick={() => onGo(EMPLOYEES)} />
        <StatCard icon={<PlaneIcon />} tone="sky" label="On leave today" value="4" context={`${approvals.filter((a) => a.what.includes('leave')).length} more asked for leave`} onClick={() => onAttendance('leave')} />
        <StatCard icon={<UserCheckIcon />} tone="amber" label="No working supervisor" value={attention.some((a) => a.id === 'sup') ? '11' : '0'} context="Engineering has 7" onClick={() => setOrgF('nosup')} />
        <StatCard icon={<LockIcon />} tone="rose" label="Can’t sign in" value={attention.some((a) => a.id === 'lock') ? '1' : '0'} context="Locked account" onClick={() => onPerson('Emeka Obi')} />
      </Grid>

      <Grid cols="2">
        <Card title="Waiting for your decision" caption={approvals.length ? `${approvals.length} requests` : 'All caught up'} actions={<CardLink onClick={() => toast({ title: 'Approvals inbox', description: 'Not part of this sample' })}>Your approvals</CardLink>}>
          {approvals.length ? (
            <List>
              {approvals.map((a) => (
                <ListItem key={a.id} className="animate-fade-in" leading={<Avatar name={a.name} size="sm" />} title={a.name} subtitle={a.what} trailing={<div className="flex gap-1.5"><Button size="sm" variant="destructive" onClick={() => onDecide(a, false)}>Decline</Button><Button size="sm" onClick={() => onDecide(a, true)}>Approve</Button></div>} />
              ))}
            </List>
          ) : (
            <EmptyState className="animate-fade-in py-6" icon={<TickCircleIcon />} title="Nothing waiting for you" description="New requests show up here." />
          )}
        </Card>
        <Card title="Needs attention" caption={attention.length ? `${attention.length} things to sort out` : 'Nothing to sort out'}>
          {attention.length ? (
            <List>
              {attention.map((a) => (
                <ListItem
                  key={a.id} className="animate-fade-in"
                  leading={<IconBadge icon={a.icon} tone={a.tone} />}
                  title={<><span className="tabular-nums">{a.count}</span> {a.title}</>}
                  subtitle={a.detail}
                  trailing={<Button size="sm" variant="secondary" loading={working === a.id} onClick={() => run(a.id, () => { setAttention((l) => l.filter((x) => x.id !== a.id)); toast({ title: a.done }); })}>{a.action}</Button>}
                />
              ))}
            </List>
          ) : (
            <EmptyState className="animate-fade-in py-6" icon={<TickCircleIcon />} title="All sorted" description="Problems with records show up here." />
          )}
        </Card>
      </Grid>

      <Card title="Who’s away and what’s on" caption={range === 'next' ? 'Mon 28 Dec – Sun 10 Jan' : 'Mon 11 Jan – Sun 24 Jan'} actions={<Select size="sm" value={range} onChange={(v) => { setRange(v); setDay(0); }} options={[{ value: 'next', label: 'Next 2 weeks' }, { value: 'after', label: 'The 2 weeks after' }]} />}>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_var(--spacing-day-detail)]">
          <CalendarStrip
            days={cal.map((c, i) => {
              const kinds = [...new Set(c.events.map((e) => e.kind))];
              return { day: c.d, weekday: c.dow, date: `${c.dow} ${c.d} ${c.month === 'Dec' ? 'December' : 'January'}`, today: range === 'next' && i === 0, weekend: c.weekend, holiday: c.holiday, markers: kinds.map((k) => ({ kind: k, ...evMeta[k] })), count: c.events.length };
            })}
            selected={day} onSelect={setDay}
            legend={(Object.keys(evMeta) as EvKind[]).map((k) => ({ kind: k, ...evMeta[k] }))}
          />
          <div key={`${range}-${day}`} className="animate-fade-in rounded-lg bg-surface-panel p-3">
            <p className="text-title font-semibold text-fg">{range === 'next' && day === 0 ? 'Today, ' : `${sel.dow} `}{sel.d} {sel.month === 'Dec' ? 'December' : 'January'}</p>
            {sel.holiday ? <p className="text-caption font-medium text-brand">{sel.holiday} · public holiday</p> : <p className="text-caption text-fg-muted">{sel.weekend ? 'Weekend' : 'Working day'}</p>}
            {sel.events.length ? (
              <List className="mt-2">
                {sel.events.map((e, j) => (
                  <ListItem key={j} onClick={() => onPerson(e.who)} leading={<Avatar name={e.who} size="sm" />} title={e.who} subtitle={e.note} trailing={<IconBadge icon={evMeta[e.kind].icon} tone={evMeta[e.kind].tone} shape="round" />} />
                ))}
              </List>
            ) : <p className="mt-3 text-sm text-fg-muted">Nobody away and nothing on.</p>}
          </div>
        </div>
      </Card>

      <Card
        title="People by department"
        caption="Who reports to whom · click anyone to move"
        actions={<Select size="sm" value={orgF} onChange={(v) => setOrgF(v as OrgFilter)} options={orgFilters.map((x) => ({ value: x.value, label: `${x.label} · ${orgCount(x.value)}` }))} />}
      >
        <OrgNavigator
          people={org}
          top={orgTop}
          defaultFocusId={org[0].id}
          highlight={orgF === 'all' ? undefined : { match: orgMatch(orgF), tone: orgTone }}
          onAssign={(g, list) => toast({ title: 'Choose a supervisor', description: `${list.length} in ${g} · opens Employee records` })}
        />
      </Card>

      <Grid cols="3">
        <Card title="Candidates by stage" caption="17 candidates · 3 open roles" actions={<CardLink onClick={() => onGo('human-resources/recruitment-management/candidates')}>All candidates</CardLink>}>
          <div className="flex flex-col gap-3">
            {[['New and screening', 6], ['Shortlisted', 1], ['Interviewing', 2], ['Offer made', 3], ['Hired', 5]].map(([l, n]) => <ProgressBar key={l} value={n as number} max={6} label={l} meta={<span className="font-semibold text-fg">{n}</span>} tone={l === 'Hired' ? 'green' : 'brand'} />)}
          </div>
          <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-line-subtle pt-3">
            <div><dt className="text-caption text-fg-muted">Average time to hire</dt><dd className="text-title font-semibold text-fg tabular-nums">23 days</dd></div>
            <div><dt className="text-caption text-fg-muted">Offers accepted</dt><dd className="text-title font-semibold text-fg tabular-nums">5 of 6</dd></div>
          </dl>
        </Card>
        <Card title="Appraisals" caption={ap.name} actions={<Select size="sm" value={cycle} onChange={setCycle} options={[{ value: 'q4', label: 'Q4 2026' }, { value: 'q3', label: 'Q3 2026' }]} />}>
          <div key={cycle} className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <RingProgress value={ap.done} max={ap.of} label={`${ap.done}/${ap.of}`} aria-label="Appraisals approved" />
              <div className="min-w-0">
                <p className="text-sm text-fg-muted">Approved</p>
                <p className="text-title font-semibold text-fg tabular-nums">{ap.done} of {ap.of}</p>
                <p className="text-caption text-fg-muted">Average score <span className="font-semibold text-fg">{ap.avg}</span></p>
              </div>
            </div>
            <div>
              <p className="mb-1 text-caption text-fg-muted">Average score by month submitted</p>
              <LineChart height="sm" categories={ap.cats} series={[{ name: 'Average score', values: ap.vals }]} format={(v: number) => `${v}%`} />
            </div>
          </div>
        </Card>
        <Card title="Leave requests" caption="By the month they were submitted" actions={<CardLink onClick={() => onAttendance('leave')}>Leave</CardLink>}>
          <BarChart height="md" categories={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[
            { name: 'Approved', color: 'chart-1', values: [2, 4, 3, 2, 3, 4] },
            { name: 'Waiting', color: 'amber', values: [0, 0, 0, 0, 1, 3] },
            { name: 'Declined', color: 'rose', values: [1, 1, 0, 1, 0, 1] },
          ]} />
          <Legend className="mt-3" items={[{ label: 'Approved', color: 'chart-1' }, { label: 'Waiting', color: 'amber' }, { label: 'Declined', color: 'rose' }]} />
        </Card>
      </Grid>

      <TeamsAtAGlance onView={(t) => toast({ title: t, description: 'Opens the team in Employee records' })} />

      <Stack>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Heading level={3}>HR modules</Heading>
            <p className="text-caption text-fg-muted">Grouped by stage of the employee journey</p>
          </div>
          <SearchInput placeholder="Find a module" value={modQ} onChange={(e) => setModQ(e.target.value)} className="w-full sm:w-64" />
        </div>
        {groups.length ? groups.map((g) => (
          <div key={g.name} className="flex flex-col gap-2.5">
            <p className="text-sm"><span className="font-semibold text-fg">{g.name}</span><span className="text-fg-muted"> · {g.desc}</span></p>
            <Grid cols="3">
              {g.modules.map((m) => <LinkTile key={m.name} icon={m.icon} title={m.name} description={m.desc} onClick={() => m.id && onGo(m.id)} />)}
            </Grid>
          </div>
        )) : <EmptyState icon={<SearchIcon />} title="No modules match" description="Try another word." />}
      </Stack>
    </View>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Employees and a profile
 * ---------------------------------------------------------------------------------------------- */

function Employees({ first, rows, flash, onOpen, onDeactivate }: { first: boolean; rows: Emp[]; flash: string[]; onOpen: (id: string) => void; onDeactivate: (id: string) => void }) {
  const toast = useToast();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [dept, setDept] = useState('');
  const [pending, setPending] = useState('');
  const [sel, setSel] = useState<string[]>([]);
  const shown = rows.filter((r) => (tab === 'all' || r.status === tab) && (!dept || r.dept === dept) && (!q || `${r.name} ${r.role} ${r.id}`.toLowerCase().includes(q.toLowerCase())));
  const cols: Column<Emp>[] = [
    { key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.role} /> },
    { key: 'id', header: 'ID' },
    { key: 'dept', header: 'Department' },
    { key: 'manager', header: 'Manager', render: (r) => <AvatarLabel name={r.manager} size="xs" /> },
    { key: 'joined', header: 'Joined' },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={empStatus[r.status][0]}>{empStatus[r.status][1]}</StatusPill> },
  ];
  return (
    <View id={EMPLOYEES} skeleton={first ? undefined : <SkeletonList headers={['Employee', 'ID', 'Department', 'Manager', 'Joined', 'Status']} />}>
      <PageHeader title="Employees" description="248 people across 5 departments" actions={<Button leadingIcon={<PlusIcon />} onClick={() => toast({ kind: 'info', title: 'Add employee', description: 'Onboarding opens here in the full app.' })}>Add employee</Button>} />
      <TableCard
        tabs={<Tabs value={tab} onChange={(t) => { setTab(t); setSel([]); }} items={[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'leave', label: 'On leave' }, { id: 'inactive', label: 'Inactive' }]} />}
        toolbar={<TableToolbar
          start={<><SearchInput placeholder="Search employees" value={q} onChange={(e) => setQ(e.target.value)} /><FilterPopover count={dept ? 1 : 0} onApply={() => setDept(pending)} onClear={() => { setDept(''); setPending(''); }}><Select label="Department" value={pending} onChange={setPending} placeholder="Any department" options={['Engineering', 'Finance', 'HR', 'Operations', 'Sales'].map((d) => ({ value: d, label: d }))} /></FilterPopover></>}
          end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Download ready', description: `${shown.length} employees · CSV` })}>Download</Button>}
        />}
        bulkBar={sel.length ? <BulkBar count={sel.length} onClear={() => setSel([])} actions={<><Button size="sm" variant="secondary" leadingIcon={<MailIcon />} onClick={() => { toast({ title: `Message sent to ${sel.length} people` }); setSel([]); }}>Message</Button><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => { toast({ title: 'Download ready', description: `${sel.length} employees · CSV` }); setSel([]); }}>Download</Button></>} /> : undefined}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={248} noun="employees" />}
      >
        <Table
          columns={cols} rows={shown} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} flashKeys={flash}
          onRowClick={(r) => onOpen(r.id)}
          empty={<EmptyState icon={<SearchIcon />} title="No employees match" description="Try another tab or clear the search and filters." />}
          rowActions={(r) => <ActionMenu label={`Actions for ${r.name}`} items={[{ label: 'View profile', icon: <EyeIcon />, onSelect: () => onOpen(r.id) }, { label: 'Message', icon: <MailIcon />, onSelect: () => toast({ title: `Message sent to ${r.name}` }) }, ...(r.status !== 'inactive' ? [{ label: 'Deactivate', icon: <TrashIcon />, tone: 'danger' as const, onSelect: () => onDeactivate(r.id) }] : [])]} />}
        />
      </TableCard>
    </View>
  );
}

const month: Day[] = Array.from({ length: 23 }, (_, i) => ({ label: String(i + 1), status: ([5, 6, 12, 13, 19, 20].includes(i) ? 'off' : i === 8 ? 'late' : i === 15 ? 'absent' : i === 16 || i === 17 ? 'leave' : i > 21 ? 'upcoming' : 'present') as Day['status'] }));
interface Leave { id: string; type: string; dates: string; days: number; status: 'pending' | 'approved' | 'declined' }
const leaveStatus: Record<Leave['status'], [StatusKind, string]> = { pending: ['warning', 'Pending'], approved: ['success', 'Approved'], declined: ['danger', 'Declined'] };

function Profile({ emp, onBack, onDeactivate, onTimesheet }: { emp: Emp; onBack: () => void; onDeactivate: () => void; onTimesheet: () => void }) {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState(emp.phone);
  const [address, setAddress] = useState('Yaba, Lagos');
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [leave, setLeave] = useState<Leave[]>([
    { id: 'l3', type: 'Annual', dates: '28–30 Oct', days: 3, status: 'pending' },
    { id: 'l2', type: 'Sick', dates: '12–13 Aug', days: 2, status: 'approved' },
    { id: 'l1', type: 'Annual', dates: '1–5 Apr', days: 5, status: 'approved' },
  ]);
  const [docs, setDocs] = useState([['Employment contract.pdf', 'PDF · 240 KB · 3 Feb 2021'], ['October payslip.pdf', 'PDF · 88 KB · 28 Oct'], ['NIN slip.jpg', 'JPG · 1.2 MB · 3 Feb 2021']]);
  const [busy, run] = useBusy();
  const [flash, flashRow] = useFlash();
  const used = leave.filter((l) => l.type === 'Annual' && l.status !== 'declined').reduce((s, l) => s + l.days, 0);
  const scope = `${EMPLOYEES}/${emp.id}`;
  return (
    <View id={scope} skeleton={<><SkeletonHeader /><Grid cols="main-side"><SkeletonCard title="Details" /><SkeletonCard title="Leave balance" /></Grid></>}>
      <DetailHeader
        back={{ label: 'Employees', onClick: onBack }}
        leading={<Avatar name={emp.name} size="xl" color="sky" />}
        title={emp.name}
        status={<StatusPill kind={empStatus[emp.status][0]}>{empStatus[emp.status][1]}</StatusPill>}
        meta={[emp.id, emp.role, emp.dept, `Joined ${emp.joined}`]}
        actions={<>
          <Button variant="secondary" leadingIcon={<MailIcon />} onClick={() => toast({ title: `Message sent to ${emp.name}` })}>Message</Button>
          <Button variant="secondary" leadingIcon={<EditIcon />} onClick={() => setEditing(true)}>Edit</Button>
          <ActionMenu variant="header" label="More actions" items={[
            { label: 'Download payslips', icon: <DownloadIcon />, onSelect: () => toast({ title: 'Payslips ready', description: '2024 · ZIP' }) },
            ...(emp.status !== 'inactive' ? [{ label: 'Deactivate', icon: <TrashIcon />, tone: 'danger' as const, onSelect: onDeactivate }] : []),
          ]} />
        </>}
      />
      {emp.status === 'inactive' && <Callout kind="info" title="Deactivated">{emp.name} can’t sign in and isn’t on future pay runs.</Callout>}
      <PageTabs value={tab} onChange={setTab} items={[{ id: 'overview', label: 'Overview' }, { id: 'leave', label: 'Leave' }, { id: 'attendance', label: 'Attendance' }, { id: 'documents', label: 'Documents' }]} />
      {tab === 'overview' && (
        <TabPanel scope={scope} id="overview">
          <Grid cols="main-side">
            <Card title="Details" actions={<CardLink onClick={() => setEditing(true)}>Edit</CardLink>}>
              <DescriptionList columns={2} items={[
                { label: 'Email', value: emp.email }, { label: 'Phone', value: `+234 ${phone}` }, { label: 'Date of birth', value: '14 May 1992' }, { label: 'Address', value: address },
                { label: 'Manager', value: <AvatarLabel name={emp.manager} size="xs" /> }, { label: 'Department', value: emp.dept }, { label: 'Employment', value: 'Full time' }, { label: 'Location', value: 'Lagos HQ' },
              ]} />
            </Card>
            <Card title="Leave balance" caption="2024" actions={<CardLink onClick={() => setLeaveOpen(true)}>Request leave</CardLink>}>
              <div className="flex flex-col gap-3">
                <ProgressBar label="Annual" meta={`${20 - used} of 20 days left`} value={used} max={20} tone="sky" />
                <ProgressBar label="Sick" meta="8 of 10 days left" value={2} max={10} tone="rose" />
                <ProgressBar label="Compassionate" meta="5 of 5 days left" value={0} max={5} tone="violet" />
              </div>
            </Card>
          </Grid>
          <Grid cols="main-side">
            <Card title="Attendance" caption="October · 18 of 19 working days" actions={<CardLink onClick={() => setTab('attendance')}>View all</CardLink>}>
              <DayStrip days={month} />
            </Card>
            <Card title="Documents" actions={<CardLink onClick={() => setTab('documents')}>View all</CardLink>}>
              <div className="flex flex-col gap-2">{docs.slice(0, 3).map(([n, m]) => <DocumentTile key={n} name={n} meta={m} />)}</div>
            </Card>
          </Grid>
        </TabPanel>
      )}
      {tab === 'leave' && (
        <TabPanel scope={scope} id="leave" skeleton={<SkeletonTable headers={['Type', 'Dates', 'Days', 'Status']} rows={3} />}>
          <TableCard toolbar={<TableToolbar start={<span className="text-title font-semibold text-fg">Leave requests</span>} end={<Button size="sm" leadingIcon={<PlusIcon />} onClick={() => setLeaveOpen(true)}>Request leave</Button>} />}>
            <Table
              columns={[
                { key: 'type', header: 'Type', primary: true, render: (r: Leave) => <span className="font-medium text-fg">{r.type} leave</span> },
                { key: 'dates', header: 'Dates' }, { key: 'days', header: 'Days', align: 'right' },
                { key: 'status', header: 'Status', render: (r: Leave) => <StatusPill kind={leaveStatus[r.status][0]}>{leaveStatus[r.status][1]}</StatusPill> },
              ]}
              rows={leave} rowKey={(r) => r.id} flashKeys={flash}
              rowActions={(r) => (r.status === 'pending' ? <span className="flex gap-1.5"><Button size="sm" variant="secondary" onClick={() => { setLeave((l) => l.map((x) => (x.id === r.id ? { ...x, status: 'declined' } : x))); flashRow(r.id); toast({ title: 'Leave declined' }); }}>Decline</Button><Button size="sm" onClick={() => { setLeave((l) => l.map((x) => (x.id === r.id ? { ...x, status: 'approved' } : x))); flashRow(r.id); toast({ title: 'Leave approved', description: `${emp.name} · ${r.dates}` }); }}>Approve</Button></span> : null)}
            />
          </TableCard>
        </TabPanel>
      )}
      {tab === 'attendance' && (
        <TabPanel scope={scope} id="attendance" skeleton={<SkeletonCard title="October" body="chart" />}>
          <Grid cols="main-side">
            <Card title="October" caption="18 of 19 working days" actions={<CardLink onClick={onTimesheet}>Timesheets</CardLink>}>
              <DayStrip days={month} />
            </Card>
            <Card title="This month">
              <DescriptionList items={[{ label: 'Avg. clock-in', value: '08:52' }, { label: 'Hours worked', value: '142h' }, { label: 'Late arrivals', value: '1' }, { label: 'Absent', value: '1 day' }]} />
            </Card>
          </Grid>
        </TabPanel>
      )}
      {tab === 'documents' && (
        <TabPanel scope={scope} id="documents" skeleton={<SkeletonCard title="Documents" body="list" />}>
          <Card title="Documents" caption={`${docs.length} files`} actions={<Button size="sm" variant="secondary" leadingIcon={<UploadIcon />} loading={busy === 'up'} onClick={() => run('up', () => { setDocs((d) => [['Guarantor form.pdf', 'PDF · 310 KB · Just now'], ...d]); toast({ title: 'Guarantor form.pdf uploaded' }); }, 1200)}>Upload</Button>}>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">{docs.map(([n, m]) => <DocumentTile key={n} name={n} meta={m} className="animate-fade-in" />)}</div>
          </Card>
        </TabPanel>
      )}

      <SidePanel
        open={editing} onClose={() => setEditing(false)} title="Edit details" meta={`${emp.name} · ${emp.id}`}
        footer={<><Button variant="destructive" onClick={() => setEditing(false)}>Cancel</Button><Button leadingIcon={<SaveIcon />} loading={busy === 'save'} onClick={() => run('save', () => { setEditing(false); toast({ title: 'Details saved', description: emp.name }); })}>Save changes</Button></>}
      >
        <Input label="Work email" value={emp.email} readOnly hint="Managed by IT" />
        <Input label="Phone" prefix="+234" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Input label="Address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <Select label="Location" value="lag" options={[{ value: 'lag', label: 'Lagos HQ' }, { value: 'abj', label: 'Abuja office' }]} />
      </SidePanel>
      <LeaveModal
        open={leaveOpen} onClose={() => setLeaveOpen(false)} left={20 - used}
        onSave={(l) => { setLeave((x) => [l, ...x]); flashRow(l.id); setLeaveOpen(false); setTab('leave'); toast({ title: 'Leave requested', description: `${l.days} days · waiting for ${emp.manager}` }); }}
      />
    </View>
  );
}

function LeaveModal({ open, onClose, onSave, left }: { open: boolean; onClose: () => void; onSave: (l: Leave) => void; left: number }) {
  const [type, setType] = useState('Annual');
  const [from, setFrom] = useState<string | undefined>('2024-11-11');
  const [to, setTo] = useState<string | undefined>('2024-11-13');
  const days = from && to ? Math.max(0, Math.round((+new Date(to) - +new Date(from)) / 864e5) + 1) : 0;
  const fmt = (d?: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');
  const err = days <= 0 ? 'End date is before the start' : type === 'Annual' && days > left ? `Only ${left} days left` : undefined;
  return (
    <Modal open={open} onClose={onClose} title="Request leave" description="It goes to the manager for approval."
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button leadingIcon={<CalendarIcon />} disabled={!!err} onClick={() => onSave({ id: `l${Date.now()}`, type, dates: `${fmt(from)} – ${fmt(to)}`, days, status: 'pending' })}>Send request</Button></>}
    >
      <div className="flex flex-col gap-3">
        <Select label="Type" value={type} onChange={setType} options={['Annual', 'Sick', 'Compassionate'].map((t) => ({ value: t, label: `${t} leave` }))} />
        <div className="grid grid-cols-2 gap-3"><DatePicker label="From" value={from} onChange={setFrom} /><DatePicker label="To" value={to} onChange={setTo} error={err} hint={!err ? `${days} working days` : undefined} /></div>
        <Textarea label="Note" rows={2} placeholder="Optional" />
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Attendance
 * ---------------------------------------------------------------------------------------------- */

function Attendance({ rows, tab, setTab, flash, onOpen, onPerson, onRemind }: { rows: AttRow[]; tab: string; setTab: (t: string) => void; flash: string[]; onOpen: (name: string) => void; onPerson: (name: string) => void; onRemind: (name: string) => void }) {
  const toast = useToast();
  const [q, setQ] = useState('');
  const shown = rows.filter((r) => (tab === 'today' || r.kind === tab) && (!q || r.name.toLowerCase().includes(q.toLowerCase())));
  const cols: Column<AttRow>[] = [
    { key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.dept} /> },
    { key: 'in', header: 'Clock in', mobileBare: true, mobileRender: (r) => (r.in !== '—' ? <span className="tabular-nums">{r.in} – {r.out !== '—' ? r.out : 'now'}</span> : null) },
    { key: 'out', header: 'Clock out', mobile: 'hide' },
    { key: 'hours', header: 'Hours', align: 'right', mobileBare: true, mobileRender: (r) => (r.hours !== '—' ? <span className="font-medium tabular-nums text-fg">{r.hours}</span> : null) },
    { key: 'note', header: 'Note', mobileBare: true, render: (r) => (r.note ? <Tag tone={r.note[0]}>{r.note[1]}</Tag> : null) },
    { key: 'kind', header: 'Status', render: (r) => <StatusPill kind={attKind[r.kind][0]}>{attKind[r.kind][1]}</StatusPill> },
  ];
  const count = (k: AttKind) => rows.filter((r) => r.kind === k).length;
  return (
    <View id={ATTENDANCE} skeleton={<SkeletonDashboard />}>
      <PageHeader title="Attendance" description="Thursday, 24 October 2024 · Lagos HQ" actions={<Button variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => toast({ title: 'Download ready', description: 'Attendance, 24 Oct · CSV' })}>Download day</Button>} />
      <Grid cols="4">
        <StatCard icon={<UserCheckIcon />} tone="green" label="Present today" value={String(205 + count('present'))} context="of 248 employees" onClick={() => setTab('today')} />
        <StatCard icon={<ClockIcon />} tone="amber" label="Late arrivals" value={String(13 + count('late'))} trend={{ value: '3', direction: 'down', label: 'vs yesterday' }} onClick={() => setTab('late')} />
        <StatCard icon={<PlaneIcon />} tone="sky" label="On leave" value={String(7 + count('leave'))} context="3 return tomorrow" onClick={() => setTab('leave')} />
        <StatCard icon={<WarningIcon />} tone="rose" label="Absent" value={String(12 + count('absent'))} trend={{ value: '2', direction: 'up', good: 'down', label: 'vs yesterday' }} onClick={() => setTab('absent')} />
      </Grid>
      <Grid cols="2-1">
        <Card title="This week" caption="Employees present per day" actions={<Legend items={[{ label: 'On time', color: 'chart-1' }, { label: 'Late', color: 'amber' }]} />}>
          <BarChart height="sm" categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} highlight={3} series={[{ name: 'On time', color: 'chart-1', values: [221, 218, 204, 198, 0] }, { name: 'Late', color: 'amber', values: [9, 12, 17, 14, 0] }]} />
        </Card>
        <Card title="Who’s out" caption="Today">
          <List>
            {rows.filter((r) => r.kind === 'leave' || r.kind === 'absent').map((r) => (
              <ListItem key={r.name} onClick={() => onPerson(r.name)} leading={<Avatar name={r.name} size="sm" />} title={r.name} subtitle={r.note?.[1] ?? 'No check-in yet'} />
            ))}
          </List>
        </Card>
      </Grid>
      <TableCard
        tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'today', label: 'Everyone' }, { id: 'late', label: 'Late' }, { id: 'absent', label: 'Absent' }, { id: 'leave', label: 'On leave' }]} />}
        toolbar={<TableToolbar start={<SearchInput placeholder="Search employees" value={q} onChange={(e) => setQ(e.target.value)} />} />}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={248} noun="employees" />}
      >
        <Table
          columns={cols} rows={shown} rowKey={(r) => r.name} flashKeys={flash} onRowClick={(r) => onOpen(r.name)}
          empty={<EmptyState icon={<TickCircleIcon />} title="Nobody here" description="No one matches this tab right now." />}
          rowActions={(r) => <ActionMenu label={`Actions for ${r.name}`} items={[
            { label: 'Edit entry', icon: <EditIcon />, onSelect: () => onOpen(r.name) },
            { label: 'View profile', icon: <EyeIcon />, onSelect: () => onPerson(r.name) },
            ...(r.kind === 'absent' ? [{ label: 'Send reminder', icon: <MailIcon />, onSelect: () => onRemind(r.name) }] : []),
          ]} />}
        />
      </TableCard>
    </View>
  );
}

function AttendanceEntry({ row, onClose, onSave, onPerson }: { row?: AttRow; onClose: () => void; onSave: (r: AttRow) => void; onPerson: (n: string) => void }) {
  const [inAt, setIn] = useState('');
  const [outAt, setOut] = useState('');
  const [kind, setKind] = useState<AttKind>('present');
  const [reason, setReason] = useState('');
  const [busy, run] = useBusy();
  const [forName, setFor] = useState<string | undefined>();
  if (row?.name !== forName) { setFor(row?.name); if (row) { setIn(row.in === '—' ? '' : row.in); setOut(row.out === '—' ? '' : row.out); setKind(row.kind); setReason(''); } }
  const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const valid = (t: string) => /^\d{2}:\d{2}$/.test(t);
  const hours = valid(inAt) && valid(outAt) && mins(outAt) > mins(inAt) ? `${Math.floor((mins(outAt) - mins(inAt)) / 60)}h ${String((mins(outAt) - mins(inAt)) % 60).padStart(2, '0')}m` : row?.hours ?? '—';
  return (
    <SidePanel
      open={!!row} onClose={onClose} size="sm"
      status={row && <StatusPill kind={attKind[row.kind][0]}>{attKind[row.kind][1]}</StatusPill>}
      title={row?.name ?? ''} meta={row ? `${row.dept} · Thu 24 Oct` : ''}
      headerActions={row && <Button size="sm" variant="secondary" onClick={() => onPerson(row.name)}>Profile</Button>}
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button leadingIcon={<SaveIcon />} disabled={!reason.trim()} loading={busy === 'save'} onClick={() => run('save', () => onSave({ ...row!, in: inAt || '—', out: outAt || '—', hours: inAt ? hours : '—', kind, note: kind === 'late' ? ['amber', 'Late'] : kind === 'present' ? undefined : row!.note }))}>Save entry</Button></>}
    >
      {row && (
        <>
          <PanelTiles items={[{ label: 'In', value: row.in }, { label: 'Out', value: row.out }, { label: 'Hours', value: row.hours }]} />
          <PanelSection title="Correct this day">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Clock in" placeholder="08:00" value={inAt} onChange={(e) => setIn(e.target.value)} error={inAt && !valid(inAt) ? 'Use HH:MM' : undefined} />
              <Input label="Clock out" placeholder="17:00" value={outAt} onChange={(e) => setOut(e.target.value)} error={outAt && !valid(outAt) ? 'Use HH:MM' : undefined} />
            </div>
            <Select label="Status" value={kind} onChange={(v) => setKind(v as AttKind)} options={(Object.keys(attKind) as AttKind[]).map((k) => ({ value: k, label: attKind[k][1] }))} />
            <Textarea label="Reason for the change" required rows={2} placeholder="Shown in the audit log" value={reason} onChange={(e) => setReason(e.target.value)} hint="Required, so changes can be traced." />
          </PanelSection>
        </>
      )}
    </SidePanel>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Timesheets
 * ---------------------------------------------------------------------------------------------- */

function Timesheets({ rows, week: w, setWeek, flash, active, onOpen, onApprove, onQuery, onApproveAll, onExport }: {
  rows: Ts[]; week: number; setWeek: (w: number) => void; flash: string[]; active?: string;
  onOpen: (n: string) => void; onApprove: (names: string[]) => void; onQuery: (n: string) => void; onApproveAll: () => void; onExport: (n: number) => void;
}) {
  const [tab, setTab] = useState('all');
  const [sel, setSel] = useState<string[]>([]);
  const { label, days } = weekOf(w);
  const shown = rows.filter((r) => tab === 'all' || r.status === tab);
  const submitted = rows.filter((r) => r.status === 'submitted');
  const queried = rows.filter((r) => r.status === 'queried');
  const selSubmitted = rows.filter((r) => sel.includes(r.name) && r.status === 'submitted');
  const cols: Column<Ts>[] = [
    { key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.dept} /> },
    ...days.map((d, i) => ({
      key: d, header: d,
      mobile: i === 0 ? ('meta' as const) : ('hide' as const), mobileBare: true,
      mobileRender: i === 0 ? (r: Ts) => { const tags = r.cells.flatMap((c, j) => (c?.tag ? [<Tag key={j} tone={c.tag[0]}>{days[j].slice(0, 3)} · {c.tag[1]}</Tag>] : [])); return tags.length ? <span className="flex flex-wrap gap-1">{tags}</span> : null; } : undefined,
      render: (r: Ts) => { const c = r.cells[i]; if (!c) return <span className="text-fg-faint">—</span>; return <div className="flex flex-col items-start gap-0.5"><span className="tabular-nums">{c.h}</span>{c.tag && <Tag tone={c.tag[0]}>{c.tag[1]}</Tag>}</div>; },
    })),
    { key: 'total', header: 'Total', align: 'right', render: (r) => <span className="font-semibold tabular-nums text-fg">{r.total}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={tsStatus[r.status][0]}>{tsStatus[r.status][1]}</StatusPill> },
  ];
  return (
    <View id={TIMESHEETS} skeleton={<SkeletonList headers={['Employee', ...days, 'Total', 'Status']} />}>
      <PageHeader
        title="Timesheets"
        description={label}
        actions={<>
          <Button variant="secondary" iconOnly aria-label="Previous week" disabled={w === 1} onClick={() => { setWeek(1); setSel([]); }}><ChevronLeftIcon /></Button>
          <Button variant="secondary" iconOnly aria-label="Next week" disabled={w === 0} onClick={() => { setWeek(0); setSel([]); }}><ChevronRightIcon /></Button>
          <Button leadingIcon={<TickCircleIcon />} disabled={!submitted.length} onClick={onApproveAll}>Approve submitted</Button>
        </>}
      />
      {submitted.length > 0 && <Callout kind="info" title={`${submitted.length} timesheet${submitted.length > 1 ? 's are' : ' is'} waiting for your approval`} action={<Button size="sm" variant="tertiary" onClick={() => setTab('submitted')}>Review</Button>}>Approved timesheets lock and feed the November pay run.</Callout>}
      <TableCard
        summary={<SummaryStrip segments={[
          { label: 'Hours logged', value: w === 0 ? '9,412h' : '9,906h', context: '248 employees' },
          { label: 'Overtime', value: w === 0 ? '186h' : '142h', context: '31 employees' },
          { label: 'Awaiting approval', value: String(submitted.length + (w === 0 ? 40 : 0)), context: 'timesheets', tone: submitted.length ? 'amber' : undefined },
          { label: 'Queried', value: String(queried.length + (w === 0 ? 2 : 0)), context: 'timesheets', tone: queried.length ? 'rose' : undefined },
        ]} />}
        tabs={<Tabs value={tab} onChange={(t) => { setTab(t); setSel([]); }} items={[{ id: 'all', label: 'All' }, { id: 'submitted', label: 'Submitted' }, { id: 'approved', label: 'Approved' }, { id: 'queried', label: 'Queried' }]} />}
        toolbar={<TableToolbar start={<span className="text-caption text-fg-muted">Click a row to see the days</span>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => onExport(shown.length)}>Download</Button>} />}
        bulkBar={sel.length ? <BulkBar count={sel.length} onClear={() => setSel([])} actions={<><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />} onClick={() => { onExport(sel.length); setSel([]); }}>Download</Button><Button size="sm" leadingIcon={<TickCircleIcon />} disabled={!selSubmitted.length} onClick={() => { onApprove(selSubmitted.map((r) => r.name)); setSel([]); }}>Approve</Button></>} /> : undefined}
        footer={<Pagination page={1} pageSize={Math.max(shown.length, 1)} total={248} noun="timesheets" />}
      >
        <div key={w} className="contents animate-fade-in">
          <Table
            columns={cols} rows={shown} rowKey={(r) => r.name} selectable selected={sel} onSelectedChange={setSel} flashKeys={flash} activeKey={active}
            onRowClick={(r) => onOpen(r.name)}
            empty={<EmptyState icon={<TickCircleIcon />} title="Nothing here" description="No timesheets match this tab for this week." />}
            rowActions={(r) => <ActionMenu label={`Actions for ${r.name}`} items={[
              { label: 'View', icon: <EyeIcon />, onSelect: () => onOpen(r.name) },
              ...(r.status === 'submitted' ? [{ label: 'Approve', icon: <TickCircleIcon />, onSelect: () => onApprove([r.name]) }, { label: 'Query', icon: <WarningIcon />, onSelect: () => onQuery(r.name) }] : []),
            ]} />}
          />
        </div>
      </TableCard>
    </View>
  );
}

function TimesheetPanel({ ts, days, onClose, onApprove, onQuery }: { ts?: Ts; days: string[]; onClose: () => void; onApprove: (n: string) => void; onQuery: (n: string) => void }) {
  return (
    <SidePanel
      open={!!ts} onClose={onClose}
      status={ts && <StatusPill kind={tsStatus[ts.status][0]}>{tsStatus[ts.status][1]}</StatusPill>}
      title={ts?.name ?? ''} meta={ts ? `${ts.dept} · ${days[0]} – ${days[4]}` : ''}
      footer={ts?.status === 'submitted' ? <><Button variant="destructive" leadingIcon={<WarningIcon />} onClick={() => onQuery(ts.name)}>Query</Button><Button leadingIcon={<TickCircleIcon />} onClick={() => onApprove(ts.name)}>Approve</Button></> : <Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      {ts && (
        <>
          {ts.query && <Callout kind="danger" title="Queried">{ts.query}</Callout>}
          <PanelTiles items={[{ label: 'Total', value: ts.total }, { label: 'Expected', value: '40h 00m' }, { label: 'Flags', value: String(ts.cells.filter((c) => c?.tag).length) }]} />
          <PanelSection title="Days">
            <List>
              {days.map((d, i) => {
                const c = ts.cells[i];
                return <ListItem key={d} leading={<IconBadge icon={<ClockIcon />} tone={c?.tag?.[0] ?? 'brand'} />} title={d} subtitle={c ? '08:00 – 17:00 shift' : 'Not filled in'} trailing={c?.tag ? <Tag tone={c.tag[0]}>{c.tag[1]}</Tag> : undefined} trailingMeta={c?.h ?? '—'} />;
              })}
            </List>
          </PanelSection>
        </>
      )}
    </SidePanel>
  );
}

function QueryModal({ name, onClose, onSend }: { name: string | null; onClose: () => void; onSend: (q: string) => void }) {
  const [q, setQ] = useState('');
  const close = () => { setQ(''); onClose(); };
  return (
    <Modal open={!!name} onClose={close} title={`Query ${name ?? ''}’s timesheet`} description="They’ll be asked to fix it and resubmit."
      footer={<><Button variant="destructive" onClick={close}>Cancel</Button><Button leadingIcon={<MailIcon />} disabled={!q.trim()} onClick={() => { onSend(q.trim()); setQ(''); }}>Send query</Button></>}
    >
      <Textarea label="What needs fixing?" required rows={3} value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Wednesday overtime wasn’t approved" />
    </Modal>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Stories
 * ---------------------------------------------------------------------------------------------- */

type Story = StoryObj<{ start: string }>;
const render: Story['render'] = ({ start }) => <ToastProvider><HRApp key={start} start={start} /></ToastProvider>;
const argTypes: Story['argTypes'] = {
  start: { name: 'Opens on', control: 'inline-radio', options: COVERED, labels: { [OVERVIEW]: 'Overview', [EMPLOYEES]: 'Employees', [ATTENDANCE]: 'Attendance', [TIMESHEETS]: 'Timesheets' } as Record<string, string> },
};

export const HR: Story = { name: 'HR', args: { start: OVERVIEW }, argTypes, render };
export const HRPhone: Story = { ...HR, name: 'HR · phone', parameters: { ...onPhone } };
