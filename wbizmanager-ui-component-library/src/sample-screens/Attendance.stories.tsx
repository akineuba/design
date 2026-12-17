import { cx } from '../utils/cx';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid, Stack } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { PageTabs, Tabs } from '../components/Tabs/Tabs';
import { Card } from '../components/Card/Card';
import { Button } from '../components/Button/Button';
import { AvatarLabel } from '../components/Avatar/Avatar';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { Tag } from '../components/Tag/Tag';
import { Callout } from '../components/Callout/Callout';
import { Select } from '../components/Select/Select';
import { Input, Textarea } from '../components/Input/Input';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { Tour, type TourStep } from '../components/Tour/Tour';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { SidePanel, PanelSection } from '../components/SidePanel/SidePanel';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { Table, type Column } from '../components/Table/Table';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { Pagination } from '../components/Pagination/Pagination';
import { List, ListItem } from '../components/ListItem/ListItem';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { ActivityTimeline, type ActivityEvent } from '../components/Timeline/Timeline';
import { LineChart } from '../components/Charts/LineChart';
import { BarChart } from '../components/Charts/BarChart';
import { DayStrip, type Day } from '../components/Charts/DayStrip';
import { Legend } from '../components/Legend/Legend';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { Skeleton, SkeletonCard } from '../components/Skeleton/Skeleton';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { RingProgress } from '../components/RingProgress/RingProgress';
import { LiveTimer } from '../components/LiveTimer/LiveTimer';
import { GeofenceMap, LocationAccuracy } from '../components/GeofenceMap/GeofenceMap';
import { SelfieCapture } from '../components/SelfieCapture/SelfieCapture';
import { SelfieCamera } from '../components/SelfieCamera/SelfieCamera';
import { ChoiceTiles } from '../components/ChoiceTiles/ChoiceTiles';
import { TimeChange } from '../components/TimeChange/TimeChange';
import { useFirstVisit, resetFirstVisits } from '../utils/useFirstVisit';
import {
  BriefcaseIcon, BuildingIcon, CalendarIcon, ChevronRightIcon, ClockIcon, CoffeeIcon, DeviceIcon, DownloadIcon, EyeIcon,
  FingerprintIcon, HelpIcon, HomeIcon, LaptopIcon, LogInIcon, LogOutIcon, PlusIcon, RefreshIcon, ShieldIcon, TrashIcon, WarningIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Attendance', parameters: { layout: 'fullscreen' } };
export default meta;

/*
 * One interactive screen. Ada Okafor, Lagos HQ, shift 08:00–17:00 (8h expected). "Today" is
 * Thursday 17 December 2026 and the page opens at 09:23, so Ada is late; the clock then runs in
 * real time. Everything is live: locate, take a selfie, check in, break, check out, fix a past day,
 * submit a timesheet, send or withdraw a request. Each tab plays its entrance the first time it opens.
 */

const PAGE = 'home/my-attendance';
type Tab = 'today' | 'history' | 'timesheets' | 'requests';

const modes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'client', label: 'Client site', icon: <BriefcaseIcon /> },
];
const modeLabel = (m: string) => modes.find((x) => x.value === m)?.label ?? m;
const modeIcon: Record<string, ReactNode> = { Office: <BuildingIcon />, Home: <HomeIcon />, 'Client site': <BriefcaseIcon /> };
const sourceIcon: Record<string, ReactNode> = { Mobile: <DeviceIcon />, Web: <LaptopIcon />, Device: <FingerprintIcon /> };
const lateReasons = ['Traffic', 'Public transport delay', 'Personal emergency', 'Medical appointment', 'Family responsibility', 'Weather', 'Vehicle issue', 'Other'].map((l) => ({ value: l, label: l }));

/* Simulated wall clock: 09:23 when the screen opens, then real time. */
const START = 9 * 3600 + 23 * 60;
const SHIFT_START = 8 * 3600;
const SHIFT_END = 17 * 3600;
const hhmm = (sec: number) => `${String(Math.floor(sec / 3600) % 24).padStart(2, '0')}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}`;
const dur = (sec: number) => `${Math.floor(sec / 3600)}h ${String(Math.floor(sec / 60) % 60).padStart(2, '0')}m`;

/** Re-renders every second and returns the simulated time of day in seconds (`speed`× real time). */
function useClock(origin: number, speed: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return START + ((now - origin) / 1000) * speed;
}

/* ------------------------------------------------------------------------------------------------
 * Shared state: today's clock, requests, fixes and timesheets live above the tabs, so switching
 * tabs never loses anything and each tab reflects what happened on the others.
 * ---------------------------------------------------------------------------------------------- */

type Phase = 'out' | 'on' | 'break' | 'done';
type Located = 'locating' | 'outside' | 'inside';
interface TodayState {
  phase: Phase;
  mode: string;
  selfie?: string;
  reason?: string;
  located: Located;
  /** Last known position, where the pin waits while locating. */
  fix: 'outside' | 'inside';
  /** Simulated seconds of day. */
  inAt?: number;
  outAt?: number;
  onSince?: number;
  breakSince?: number;
  worked: number;
  events: ActivityEvent[];
}
const workedNow = (t: TodayState, now: number) => t.worked + (t.onSince !== undefined ? now - t.onSince : 0);

type RequestType = 'missed-out' | 'missing-day' | 'wrong-times' | 'outside';
const requestTypes: { value: RequestType; label: string }[] = [
  { value: 'missed-out', label: 'Missed check-out' },
  { value: 'missing-day', label: 'Missing day' },
  { value: 'wrong-times', label: 'Wrong times' },
  { value: 'outside', label: 'Outside the geofence' },
];
const typeLabel = (t: RequestType) => requestTypes.find((x) => x.value === t)?.label;
const typeTone: Record<RequestType, 'rose' | 'sky' | 'amber' | 'violet'> = { 'missed-out': 'rose', 'missing-day': 'sky', 'wrong-times': 'amber', outside: 'violet' };

interface RequestDraft { type: RequestType; date: string; from: [string, string] | null; to: [string, string] }
interface RequestRow { id: string; date: string; type: RequestType; from: [string, string] | null; to: [string, string]; reason: string; approver: string; status: 'pending' | 'approved' | 'rejected'; sent: string }
const initialRequests: RequestRow[] = [
  { id: 'r5', date: 'Thu 26 Nov', type: 'missing-day', from: null, to: ['08:05', '17:06'], reason: 'Phone battery died at the gate', approver: 'Kunle Bello', status: 'pending', sent: '27 Nov' },
  { id: 'r4', date: 'Tue 24 Nov', type: 'missing-day', from: null, to: ['08:00', '17:00'], reason: 'Biometric device was offline', approver: 'Kunle Bello', status: 'approved', sent: '24 Nov' },
  { id: 'r3', date: 'Mon 23 Nov', type: 'wrong-times', from: ['10:33', '00:59'], to: ['10:33', '17:30'], reason: 'Checked out on the wrong day', approver: 'Kunle Bello', status: 'approved', sent: '24 Nov' },
  { id: 'r2', date: 'Tue 20 Oct', type: 'missed-out', from: ['14:51', '00:59'], to: ['14:51', '17:04'], reason: 'Forgot to check out', approver: 'Kunle Bello', status: 'rejected', sent: '21 Oct' },
  { id: 'r1', date: 'Thu 13 Aug', type: 'outside', from: null, to: ['08:10', '17:00'], reason: 'Working from the Ikeja warehouse', approver: 'Halima Musa', status: 'approved', sent: '13 Aug' },
];
const reqStatus: Record<RequestRow['status'], [StatusKind, string]> = { pending: ['warning', 'Pending'], approved: ['success', 'Approved'], rejected: ['danger', 'Rejected'] };
const dayLabel = (iso: string) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '') : '—');
const FIX9: RequestDraft = { type: 'missed-out', date: '2026-12-09', from: ['07:49', '23:59'], to: ['07:49', '17:15'] };

/** Row keys that flash once after a change, then clear so revisiting the tab doesn't replay it. */
function useFlash() {
  const [keys, setKeys] = useState<string[]>([]);
  const flash = (k: string) => {
    setKeys((v) => [...v, k]);
    window.setTimeout(() => setKeys((v) => v.filter((x) => x !== k)), 1700);
  };
  return [keys, flash] as const;
}

/* ------------------------------------------------------------------------------------------------
 * Tab panels: a skeleton the first time a tab opens, then its entrance (cards fade up in reading
 * order, charts and rings draw in). Coming back to a tab shows it at rest with a quick fade.
 * ---------------------------------------------------------------------------------------------- */

function TabPanel({ id, skeleton, offset, children }: { id: Tab; skeleton?: ReactNode; offset?: boolean; children: ReactNode }) {
  const first = useFirstVisit(`${PAGE}/${id}`);
  const [loading, setLoading] = useState(first && Boolean(skeleton));
  useEffect(() => {
    if (!loading) return;
    const t = window.setTimeout(() => setLoading(false), 700);
    return () => window.clearTimeout(t);
  }, [loading]);
  if (loading) return <div className="contents" aria-busy>{skeleton}</div>;
  if (!first) return <div className="animate-fade-in flex flex-col gap-3">{children}</div>;
  return <div className="contents" data-entrance style={offset ? ({ '--wbiz-offset': '140ms' } as CSSProperties) : undefined}>{children}</div>;
}

function SkeletonTable({ headers, rows = 6 }: { headers: string[]; rows?: number }) {
  return (
    <TableCard>
      <Table columns={headers.map((h) => ({ key: h, header: h }))} rows={[] as Record<string, string>[]} rowKey={() => ''} loading={rows} />
    </TableCard>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Header: How it works, privacy
 * ---------------------------------------------------------------------------------------------- */

const tourSteps: TourStep[] = [
  { target: 'mode', title: 'Pick where you’re working', body: 'Office check-ins must be inside your site’s geofence. Working from home or on the road? Pick that instead.' },
  { target: 'selfie', title: 'Take a quick selfie', body: 'One photo per check-in, so your manager knows it’s you. No face scanning.' },
  { target: 'reason', title: 'Late? Pick a reason', body: 'Only shows after your shift has started. Your manager sees it with your check-in.' },
  { target: 'checkin', title: 'Check in', body: 'It unlocks once everything above is done. The line under it says what’s still missing.' },
  { target: 'clock', title: 'Your time on the clock', body: 'Start and end breaks and check out from here. Unpaid breaks don’t count as worked time.' },
  { selector: '[role=tab][data-tab="requests"]', title: 'Fix a missed day in Requests', body: 'Forgot to check out? You’re checked out at 23:59. Ask for a fix here and your manager approves it.' },
];

function PrivacyPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <SidePanel
        open={open}
        onClose={onClose}
        size="sm"
        title="Privacy & consent"
        status={<StatusPill kind="success">Consent given</StatusPill>}
        footerStart={<Button variant="destructive" onClick={() => setConfirm(true)}>Withdraw consent</Button>}
        footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
      >
        <PanelSection title="What we record when you check in">
          <DescriptionList items={[
            { label: 'Location', value: 'Your position at check-in and check-out' },
            { label: 'Selfie', value: 'One photo per check-in' },
            { label: 'Kept for', value: '12 months, then deleted' },
          ]} />
        </PanelSection>
        <PanelSection title="Your consent">
          <DescriptionList items={[{ label: 'Given', value: '16 Dec 2026' }, { label: 'Review due', value: '16 Dec 2027' }]} />
        </PanelSection>
      </SidePanel>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); onClose(); toast({ kind: 'info', title: 'Consent kept', description: 'This is a demo, so nothing was withdrawn.' }); }}
        tone="danger"
        title="Withdraw consent?"
        description="You won’t be able to check in until you give consent again. Records you already have are kept for 12 months."
        confirmLabel="Withdraw consent"
      />
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The screen
 * ---------------------------------------------------------------------------------------------- */

function MyAttendance({ speed }: { speed: number }) {
  // Replay every entrance each time the story opens (a real page plays it once per session).
  useState(() => resetFirstVisits());
  const toast = useToast();
  const origin = useRef(Date.now()).current;
  const [tab, setTab] = useState<Tab>('today');
  const [privacy, setPrivacy] = useState(false);
  const [tour, setTour] = useState(false);
  // The tour points at the Today card, so open it there.
  const startTour = () => { setTab('today'); window.setTimeout(() => setTour(true), tab === 'today' ? 0 : 900); };
  const [draft, setDraft] = useState<RequestDraft | null>(null);
  const [viewing, setViewing] = useState<RequestRow | null>(null);

  const [today, setToday] = useState<TodayState>({ phase: 'out', mode: 'office', located: 'locating', fix: 'outside', worked: 0, events: [] });
  const [requests, setRequests] = useState<RequestRow[]>(initialRequests);
  const [submitted, setSubmitted] = useState<string[]>([]);
  const [reqFlash, flashRequest] = useFlash();
  const [dayFlash, flashDay] = useFlash();
  const [sheetFlash, flashSheet] = useFlash();
  const fix9Sent = requests.some((r) => r.date === 'Wed 9 Dec' && r.type === 'missed-out');

  // First fix on open: a moment of locating, then the (weak) reading puts Ada just outside the fence.
  const locate = (to: 'outside' | 'inside') => {
    setToday((t) => ({ ...t, located: 'locating' }));
    window.setTimeout(() => setToday((t) => ({ ...t, located: to, fix: to })), 1400);
  };
  useEffect(() => locate('outside'), []);

  const sendRequest = (row: Omit<RequestRow, 'id' | 'status' | 'sent' | 'approver'>) => {
    const id = `r${Date.now()}`;
    setRequests((rs) => [{ ...row, id, status: 'pending', sent: 'Today', approver: 'Kunle Bello' }, ...rs]);
    flashRequest(id);
    if (row.date === 'Wed 9 Dec') { flashDay('9'); flashSheet('p50'); }
    toast({ title: 'Request sent', description: 'Kunle Bello will review it.', action: { label: 'View', onClick: () => setTab('requests') } });
  };
  const withdraw = (id: string) => {
    setRequests((rs) => rs.filter((r) => r.id !== id));
    toast({ title: 'Request withdrawn' });
  };
  const submitSheet = (id: string, period: string) => {
    setSubmitted((s) => [...s, id]);
    flashSheet(id);
    toast({ title: `Timesheet for ${period} submitted`, description: 'Sent to Kunle Bello for approval' });
  };

  return (
    <Screen page={PAGE} crumbs={[{ label: 'Home' }, { label: 'My attendance' }]}>
      <Page entrance={PAGE}>
        <PageHeader
          title="My attendance"
          description="Thursday, 17 December 2026 · Shift 08:00 – 17:00 · Lagos HQ"
          actions={<>
            <Button variant="secondary" leadingIcon={<HelpIcon />} onClick={startTour}>How it works</Button>
            <ActionMenu variant="header" label="More actions" items={[
              { label: 'Privacy & consent', icon: <ShieldIcon />, onSelect: () => setPrivacy(true) },
              { label: 'Download my records', icon: <DownloadIcon />, onSelect: () => toast({ title: 'Preparing your records', description: 'December 2026 · CSV' }) },
            ]} />
          </>}
        />
        <PageTabs
          value={tab}
          onChange={(t) => setTab(t as Tab)}
          items={[{ id: 'today', label: 'Today' }, { id: 'history', label: 'History' }, { id: 'timesheets', label: 'Timesheets' }, { id: 'requests', label: 'Requests' }]}
        />
        {tab === 'today' && (
          <TabPanel id="today" offset>
            <Today origin={origin} speed={speed} state={today} setState={setToday} onLocate={locate} onRequest={setDraft} />
          </TabPanel>
        )}
        {tab === 'history' && (
          <TabPanel id="history" skeleton={<><Grid cols="main-side"><SkeletonCard title="Attendance · December" body="chart" /><SkeletonCard title="Punctuality" body="lines" /></Grid><SkeletonTable headers={['Date', 'Where', 'Source', 'In', 'Out', 'Hours', 'Status', 'Note']} /></>}>
            <History origin={origin} speed={speed} today={today} fix9Sent={fix9Sent} flash={dayFlash} onFix={setDraft} onViewRequests={() => setTab('requests')} />
          </TabPanel>
        )}
        {tab === 'timesheets' && (
          <TabPanel id="timesheets" skeleton={<><Grid cols="main-side"><SkeletonCard title="Planned vs worked" body="chart" /><SkeletonCard title="Needs you" body="list" /></Grid><SkeletonTable headers={['Period', 'Worked', 'Expected', 'Overtime', 'To fix', 'Due', 'Status']} /></>}>
            <Timesheets fix9Sent={fix9Sent} submitted={submitted} flash={sheetFlash} onSubmit={submitSheet} onFix={() => setDraft(FIX9)} onViewRequests={() => setTab('requests')} />
          </TabPanel>
        )}
        {tab === 'requests' && (
          <TabPanel id="requests" skeleton={<SkeletonTable headers={['Day', 'Type', 'Change', 'Reason', 'Approver', 'Status']} rows={5} />}>
            <Requests rows={requests} flash={reqFlash} onNew={() => setDraft({ type: 'missing-day', date: '', from: null, to: ['08:00', '17:00'] })} onView={setViewing} onWithdraw={withdraw} />
          </TabPanel>
        )}
      </Page>
      <RequestPanel draft={draft} onClose={() => setDraft(null)} onSend={sendRequest} />
      <RequestDetails request={viewing} onClose={() => setViewing(null)} onWithdraw={(id) => { setViewing(null); withdraw(id); }} />
      <PrivacyPanel open={privacy} onClose={() => setPrivacy(false)} />
      <Tour steps={tourSteps} open={tour} onClose={() => setTour(false)} />
    </Screen>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Today
 * ---------------------------------------------------------------------------------------------- */

function Today({ origin, speed, state: t, setState, onLocate, onRequest }: {
  origin: number;
  speed: number;
  state: TodayState;
  setState: (f: (t: TodayState) => TodayState) => void;
  onLocate: (to: 'outside' | 'inside') => void;
  onRequest: (d: RequestDraft) => void;
}) {
  const toast = useToast();
  const now = useClock(origin, speed);
  const [camera, setCamera] = useState(false);
  const [checking, setChecking] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);

  const clockedIn = t.phase !== 'out';
  const office = t.mode === 'office';
  const outside = office && t.located === 'outside';
  const worked = workedNow(t, now);
  const lateBy = (t.inAt ?? now) - SHIFT_START;

  const missing = [
    !t.selfie && 'take a selfie',
    !t.reason && 'pick why you’re late',
    office && t.located === 'locating' && 'wait for your location',
    outside && 'be inside the geofence',
  ].filter(Boolean) as string[];

  const status: Record<Phase, [StatusKind, string]> = {
    out: ['warning', `Late · shift started 08:00`],
    on: ['success', 'On the clock'],
    break: ['info', `On a break · since ${hhmm(t.breakSince ?? now)}`],
    done: ['neutral', `Checked out · ${hhmm(t.outAt ?? now)}`],
  };

  const checkIn = () => {
    setChecking(true);
    window.setTimeout(() => {
      const at = now;
      setChecking(false);
      setState((s) => ({
        ...s, phase: 'on', inAt: at, onSince: at,
        events: [{ icon: <LogInIcon />, tone: 'amber', title: 'Checked in', meta: `${modeLabel(s.mode)} · Web · late ${dur(at - SHIFT_START)} · ${s.reason}`, time: hhmm(at) }],
      }));
      toast({ title: `Checked in at ${hhmm(at)}`, description: `${modeLabel(t.mode)}${office ? ' · Lagos HQ' : ''}` });
    }, 700);
  };
  const startBreak = () => setState((s) => ({
    ...s, phase: 'break', worked: workedNow(s, now), onSince: undefined, breakSince: now,
    events: [...s.events, { icon: <CoffeeIcon />, tone: 'amber', title: 'Break started', meta: 'Unpaid', time: hhmm(now) }],
  }));
  const endBreak = () => setState((s) => ({
    ...s, phase: 'on', onSince: now, breakSince: undefined,
    events: [...s.events, { icon: <LogInIcon />, title: 'Back from break', meta: `${dur(now - (s.breakSince ?? now))} break`, time: hhmm(now) }],
  }));
  const checkOut = () => {
    setConfirmOut(false);
    const total = workedNow(t, now);
    setState((s) => ({
      ...s, phase: 'done', worked: total, onSince: undefined, breakSince: undefined, outAt: now,
      events: [...s.events, { icon: <LogOutIcon />, tone: 'grey', title: 'Checked out', meta: `${dur(total)} worked · left early`, time: hhmm(now) }],
    }));
    toast({ title: `Checked out at ${hhmm(now)}`, description: `${dur(total)} worked today` });
  };

  // The shift bar: worked, break and what's left of 8 hours, in seconds.
  const left = Math.max(0, 8 * 3600 - worked);
  const breakTotal = t.inAt !== undefined ? Math.max(0, (t.outAt ?? now) - t.inAt - worked) : 0;

  return (
    <Grid cols="main-side">
      <Stack>
        <Card>
          <div data-tour="clock" className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span key={status[t.phase][1]} className="inline-flex animate-fade-in"><StatusPill kind={status[t.phase][0]}>{status[t.phase][1]}</StatusPill></span>
              <div className="mt-3"><LiveTimer controlled seconds={Math.floor(worked)} running={t.phase === 'on'} /></div>
              <p className="mt-1.5 text-sm text-fg-muted">
                {clockedIn ? <>Checked in {hhmm(t.inAt!)} · {modeLabel(t.mode)} · late {dur(lateBy)}</> : 'Time on the clock today'}
              </p>
            </div>
            {(t.phase === 'on' || t.phase === 'break') && (
              <div key={t.phase} className="flex animate-fade-in gap-2">
                {t.phase === 'on'
                  ? <Button variant="secondary" leadingIcon={<CoffeeIcon />} onClick={startBreak}>Start break</Button>
                  : <Button variant="secondary" leadingIcon={<CoffeeIcon />} onClick={endBreak}>End break</Button>}
                <Button leadingIcon={<LogOutIcon />} onClick={() => setConfirmOut(true)} disabled={t.phase === 'break'}>Check out</Button>
              </div>
            )}
          </div>

          {!clockedIn ? (
            <div className="mt-4 flex flex-col gap-4 border-t border-line-subtle pt-4">
              <div data-tour="mode"><ChoiceTiles aria-label="Where are you working today" options={modes} value={t.mode} onChange={(m) => setState((s) => ({ ...s, mode: m }))} /></div>
              {outside && (
                <div className="animate-fade-in">
                  <Callout
                    kind="danger"
                    title="You’re 240 m outside Lagos HQ"
                    action={<Button size="sm" variant="secondary" onClick={() => onRequest({ type: 'outside', date: '2026-12-17', from: null, to: [hhmm(now), '17:00'] })}>Request override</Button>}
                  >
                    Move closer and refresh your location, or ask your manager to approve this check-in.
                  </Callout>
                </div>
              )}
              <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
                <div data-tour="selfie"><SelfieCapture src={t.selfie} takenAt={`Taken at ${hhmm(now)}`} onCapture={() => setCamera(true)} onRetake={() => setCamera(true)} /></div>
                <div data-tour="reason"><Select label="Why are you late?" required placeholder="Choose a reason" options={lateReasons} value={t.reason} onChange={(r) => setState((s) => ({ ...s, reason: r }))} /></div>
              </div>
              <Input placeholder="Add a note for your manager (optional)" aria-label="Note for your manager" />
              <div data-tour="checkin" className="flex flex-col gap-1.5">
                <Button fullWidth leadingIcon={<LogInIcon />} disabled={missing.length > 0} loading={checking} onClick={checkIn}>Check in</Button>
                {missing.length > 0 && <p className="text-center text-caption text-fg-muted">To check in, {missing.join(', ')}.</p>}
              </div>
            </div>
          ) : (
            <div key="clock" className="mt-auto animate-fade-in pt-5">
              <div className="mb-2 flex items-center justify-between text-caption text-fg-muted">
                <span>Your 8 hours</span>
                <Legend items={[{ label: 'Worked', color: 'chart-1' }, { label: 'Break', color: 'amber' }, { label: t.phase === 'done' ? 'Short' : 'Left', color: 'grey' }]} />
              </div>
              <BreakdownBar
                legend="none"
                segments={[
                  { label: 'Worked', value: Math.max(worked, 1), color: 'chart-1' },
                  { label: 'Break', value: breakTotal, color: 'amber' },
                  { label: t.phase === 'done' ? 'Short' : 'Left', value: left, color: 'grey' },
                ]}
              />
              <div className="mt-1.5 flex justify-between text-2xs tabular-nums text-fg-faint">
                <span>Check-in {hhmm(t.inAt!)}</span>
                <span>{t.phase === 'done' ? `Checked out ${hhmm(t.outAt!)}` : `Shift ends ${hhmm(SHIFT_END)}`}</span>
              </div>
              {t.phase === 'done' && (
                <div className="mt-4 flex animate-fade-in items-center justify-between gap-3 border-t border-line-subtle pt-4 text-base text-fg-secondary">
                  <span>You’re done for today. See you tomorrow at 08:00.</span>
                  <Button size="sm" variant="tertiary" onClick={() => onRequest({ type: 'wrong-times', date: '2026-12-17', from: [hhmm(t.inAt!), hhmm(t.outAt!)], to: [hhmm(t.inAt!), hhmm(t.outAt!)] })}>Something wrong?</Button>
                </div>
              )}
            </div>
          )}
        </Card>

        <Grid cols="2">
          <Card title="Hours checked in today">
            <div className="flex flex-1 items-center gap-5 pt-2">
              <RingProgress size="lg" value={worked / 3600} max={8} icon={<ClockIcon />} label={`${Math.floor((worked / (8 * 3600)) * 100)}%`} aria-label="Hours checked in today" />
              <div>
                <p className="text-[30px] font-semibold leading-none tracking-tight text-fg tabular-nums">{dur(worked)}</p>
                <p className="mt-1 text-base text-fg-muted">of 8h expected</p>
                <p className="mt-3 flex items-center gap-1.5 text-sm text-fg-muted">
                  <span className={t.phase === 'on' ? 'size-dot animate-pulse rounded-full bg-green-fill' : 'size-dot rounded-full bg-grey-fill'} />
                  {t.phase === 'on' ? 'Live · updated just now' : t.phase === 'break' ? 'Paused for your break' : t.phase === 'done' ? 'Final for today' : 'Starts when you check in'}
                </p>
              </div>
            </div>
          </Card>
          {clockedIn ? (
            <Card key="today" title="Today" className="animate-fade-in">
              <ActivityTimeline animateNew events={t.events} />
            </Card>
          ) : (
            <Card title="This week" caption="14 – 20 Dec">
              <DayStrip days={(['present', 'present', 'present', 'upcoming', 'upcoming', 'off', 'off'] as const).map((st, i) => ({ label: 'MTWTFSS'[i], status: st }))} legend={false} />
              <div className="mt-auto grid grid-cols-2 divide-x divide-line-subtle rounded-lg bg-surface-page py-2 text-center">
                <div><p className="text-caption text-fg-muted">Worked</p><p className="text-md font-semibold text-fg tabular-nums">24h 03m</p></div>
                <div><p className="text-caption text-fg-muted">Avg. check-in</p><p className="text-md font-semibold text-fg tabular-nums">07:58</p></div>
              </div>
            </Card>
          )}
        </Grid>
      </Stack>

      <Card
        title="Your location"
        padding="none"
        actions={<Button size="sm" variant="tertiary" leadingIcon={<RefreshIcon />} loading={t.located === 'locating'} onClick={() => onLocate('inside')}>Refresh</Button>}
      >
        <GeofenceMap
          site={office ? 'Lagos HQ' : modeLabel(t.mode)}
          status={!office ? 'remote' : t.fix}
          locating={t.located === 'locating'}
          distance="240 m away"
          person={{ name: 'Ada Okafor', time: hhmm(t.inAt ?? now) }}
        />
        {t.located === 'locating' ? (
          <div className="flex flex-col gap-3 p-3.5" aria-busy>
            <div className="flex items-center gap-4">
              <Skeleton shape="circle" className="size-[64px]" />
              <div className="flex flex-1 flex-col gap-2"><Skeleton width="30%" /><Skeleton shape="block" width="40%" height={24} /><Skeleton width="55%" /></div>
            </div>
            <Skeleton shape="block" height={6} />
            <Skeleton shape="block" height={52} />
          </div>
        ) : (
          <LocationAccuracy
            key={t.located}
            className="animate-fade-in p-3.5"
            metres={t.located === 'outside' ? 62 : 35}
            meta={t.located === 'outside' ? 'Best of 3 · just now' : 'Best of 4 · just now'}
            address={t.located === 'outside' ? 'Town Planning Way, Ilupeju, Lagos' : 'Oduwobi Street, Ilupeju, Mushin, Lagos'}
            coords={t.located === 'outside' ? '6.551920, 3.357441' : '6.549790, 3.360002'}
          />
        )}
      </Card>

      <SelfieCamera open={camera} demo stamp={`${hhmm(now)} · ${office ? 'Lagos HQ' : modeLabel(t.mode)}`} onClose={() => setCamera(false)} onUse={(src) => { setState((s) => ({ ...s, selfie: src })); setCamera(false); }} />
      <ConfirmDialog
        open={confirmOut}
        onClose={() => setConfirmOut(false)}
        onConfirm={checkOut}
        title="Check out early?"
        description={`Your shift ends at 17:00. You’ll have worked ${dur(worked)} today; the rest shows as short hours on your timesheet.`}
        confirmLabel="Check out"
      />
    </Grid>
  );
}

/* ------------------------------------------------------------------------------------------------
 * History
 * ---------------------------------------------------------------------------------------------- */

interface DayRow { id: string; date: string; mode?: string; source?: string; in?: string; out?: string; auto?: boolean; hours: string; status: [StatusKind, string]; flag?: [('amber' | 'rose' | 'violet' | 'sky'), string]; fix?: RequestDraft }
const pastDays: DayRow[] = [
  { id: '16', date: 'Wed 16 Dec', mode: 'Office', source: 'Device', in: '07:52', out: '17:08', hours: '8h 16m', status: ['success', 'On time'] },
  { id: '15', date: 'Tue 15 Dec', mode: 'Home', source: 'Web', in: '08:03', out: '17:01', hours: '7h 58m', status: ['success', 'On time'] },
  { id: '14', date: 'Mon 14 Dec', mode: 'Office', source: 'Device', in: '08:41', out: '17:30', hours: '7h 49m', status: ['warning', 'Late'], flag: ['amber', 'Late 41m · Traffic'] },
  { id: '11', date: 'Fri 11 Dec', hours: '—', status: ['violet', 'Annual leave'] },
  { id: '10', date: 'Thu 10 Dec', mode: 'Client site', source: 'Mobile', in: '07:55', out: '18:20', hours: '9h 25m', status: ['success', 'On time'], flag: ['violet', 'Overtime 1h 25m'] },
  { id: '9', date: 'Wed 9 Dec', mode: 'Office', source: 'Device', in: '07:49', out: '23:59', auto: true, hours: '16h 10m', status: ['danger', 'Needs fixing'], flag: ['rose', 'No check-out'], fix: FIX9 },
  { id: '8', date: 'Tue 8 Dec', mode: 'Office', source: 'Device', in: '07:57', out: '17:02', hours: '8h 05m', status: ['success', 'On time'] },
  { id: '7', date: 'Mon 7 Dec', mode: 'Office', source: 'Mobile', in: '08:02', out: '17:00', hours: '7h 58m', status: ['success', 'On time'] },
];

const december: Day[] = Array.from({ length: 23 }, (_, i) => {
  const d = i + 1;
  const dow = (d + 1) % 7; // 1 Dec 2026 is a Tuesday: 0 = Sunday
  const status: Day['status'] = dow === 0 || dow === 6 ? 'off' : d > 17 ? 'upcoming' : d === 11 ? 'leave' : d === 14 || d === 3 || d === 17 ? 'late' : 'present';
  return { label: String(d), status };
});

function BigFigure({ value, unit, label }: { value: string; unit: string; label: string }) {
  return (
    <div>
      <p className="text-fg"><span className="text-[34px] font-semibold leading-none tracking-tight tabular-nums">{value}</span><span className="ml-0.5 text-lg font-semibold text-fg-secondary">{unit}</span></p>
      <p className="mt-1 text-base text-fg-muted">{label}</p>
    </div>
  );
}

function History({ origin, speed, today, fix9Sent, flash, onFix, onViewRequests }: { origin: number; speed: number; today: TodayState; fix9Sent: boolean; flash: string[]; onFix: (d: RequestDraft) => void; onViewRequests: () => void }) {
  const now = useClock(origin, speed);
  const [tab, setTab] = useState('all');
  const [month, setMonth] = useState('dec');
  const todayRow: DayRow = today.phase === 'out'
    ? { id: '17', date: 'Thu 17 Dec', hours: '—', status: ['neutral', 'Not checked in'] }
    : {
      id: '17', date: 'Thu 17 Dec', mode: modeLabel(today.mode), source: 'Web', in: hhmm(today.inAt!), out: today.outAt !== undefined ? hhmm(today.outAt) : undefined,
      hours: dur(workedNow(today, now)), status: today.phase === 'done' ? ['warning', 'Left early'] : ['info', 'On the clock'], flag: ['amber', `Late ${dur((today.inAt ?? 0) - SHIFT_START)} · ${today.reason}`],
    };
  const all = [todayRow, ...pastDays.map((r) => (r.id === '9' && fix9Sent ? { ...r, status: ['warning', 'Fix sent'] as [StatusKind, string], flag: ['sky', 'Waiting for Kunle'] as DayRow['flag'], fix: undefined } : r))];
  const rows = tab === 'flagged' ? all.filter((r) => r.flag || r.fix) : all;
  const cols: Column<DayRow>[] = [
    { key: 'date', header: 'Date', primary: true, width: '120px' },
    { key: 'mode', header: 'Where', mobileBare: true, mobileRender: (r) => (r.mode ? <span className="inline-flex items-center gap-1.5"><span className="size-icon text-fg-muted">{modeIcon[r.mode]}</span>{r.mode}</span> : null), render: (r) => (r.mode ? <span className="inline-flex items-center gap-1.5"><span className="size-icon text-fg-muted">{modeIcon[r.mode]}</span>{r.mode}</span> : <span className="text-fg-faint">—</span>) },
    { key: 'source', header: 'Source', mobile: 'hide', render: (r) => (r.source ? <span className="inline-flex items-center gap-1.5 text-fg-muted"><span className="size-icon-sm">{sourceIcon[r.source]}</span>{r.source}</span> : null) },
    { key: 'in', header: 'In', mobileBare: true, mobileRender: (r) => (r.in ? <span className={cx('tabular-nums', r.auto && 'text-rose-ink')}>{r.in} – {r.out ?? 'now'}{r.auto ? ' · auto' : ''}</span> : null), render: (r) => <span className="tabular-nums">{r.in ?? '—'}</span> },
    { key: 'out', header: 'Out', mobile: 'hide', render: (r) => (r.auto ? <span className="tabular-nums text-rose-ink">{r.out} · auto</span> : <span className="tabular-nums">{r.out ?? '—'}</span>) },
    { key: 'hours', header: 'Hours', align: 'right', mobileBare: true, mobileRender: (r) => (r.in ? <span className="tabular-nums font-medium text-fg">{r.hours}</span> : null), render: (r) => <span className="tabular-nums">{r.hours}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
    { key: 'flag', header: 'Note', mobileBare: true, render: (r) => (r.flag ? <Tag tone={r.flag[0]}>{r.flag[1]}</Tag> : null) },
  ];
  return (
    <>
      <Grid cols="main-side">
        <Card title="Attendance · December" actions={<Select size="sm" value={month} onChange={setMonth} options={[{ value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]} />}>
          <div className="grid grid-cols-3 gap-4 pb-4 pt-1">
            <BigFigure value="100" unit="%" label="Present" />
            <BigFigure value="8.1" unit="h" label="Avg. hours" />
            <BigFigure value="3.4" unit="h" label="Overtime" />
          </div>
          <LineChart
            height="sm"
            categories={['1', '2', '3', '4', '7', '8', '9', '10', '14', '15', '16']}
            series={[
              { name: 'Worked', values: [8.1, 8.2, 7.6, 8.0, 8.0, 8.1, 8.0, 9.4, 7.8, 8.0, 8.3] },
              { name: 'Expected', values: Array(11).fill(8), color: 'grey', dashed: true },
            ]}
            format={(v) => `${v}h`}
          />
        </Card>
        <Card title="Punctuality" caption="December · 12 working days">
          <div className="flex items-center gap-5 py-1">
            <RingProgress value={9} max={12} label="75%" aria-label="On-time check-ins" />
            <div>
              <p className="text-xl font-semibold text-fg tabular-nums">9 of 12</p>
              <p className="text-base text-fg-muted">days on time</p>
              <p className="mt-2 text-sm text-fg-muted">Avg. check-in <span className="font-medium text-fg">08:04</span></p>
            </div>
          </div>
          <div className="mt-auto pt-4"><DayStrip days={december} /></div>
        </Card>
      </Grid>
      <TableCard
        tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All days' }, { id: 'flagged', label: 'Needs attention' }]} />}
        toolbar={<TableToolbar start={<><FilterChip label="Where" /><FilterChip label="Source" /></>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}
        footer={<Pagination page={1} pageSize={9} total={13} noun="days" />}
      >
        <Table
          columns={cols}
          rows={rows}
          rowKey={(r) => r.id}
          selectable
          flashKeys={flash}
          rowActions={(r) => (r.fix
            ? <Button size="sm" variant="secondary" onClick={() => onFix(r.fix!)}>Fix</Button>
            : r.id === '9' ? <Button size="sm" variant="tertiary" trailingIcon={<ChevronRightIcon />} onClick={onViewRequests}>View</Button>
              : r.in ? <ActionMenu label={r.date} items={[{ label: 'Request a correction', icon: <ClockIcon />, onSelect: () => onFix({ type: 'wrong-times', date: '', from: [r.in!, r.out ?? r.in!], to: [r.in!, r.out ?? '17:00'] }) }]} /> : null)}
        />
      </TableCard>
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Timesheets
 * ---------------------------------------------------------------------------------------------- */

interface Period { id: string; period: string; worked: string; expected: string; overtime: string; exceptions: number; status: [StatusKind, string]; due: string; overdue?: boolean; action?: 'submit' | 'fix' }
const periods: Period[] = [
  { id: 'p51', period: '14 – 20 Dec', worked: '24h 03m', expected: '40h', overtime: '—', exceptions: 0, status: ['info', 'Open'], due: 'Tue 22 Dec' },
  { id: 'p50', period: '7 – 13 Dec', worked: '40h 30m', expected: '32h', overtime: '1h 25m', exceptions: 1, status: ['neutral', 'Draft'], due: 'Tue 15 Dec', overdue: true, action: 'fix' },
  { id: 'p49', period: '30 Nov – 6 Dec', worked: '39h 50m', expected: '40h', overtime: '—', exceptions: 0, status: ['neutral', 'Draft'], due: 'Tue 8 Dec', overdue: true, action: 'submit' },
  { id: 'p48', period: '23 – 29 Nov', worked: '40h 10m', expected: '40h', overtime: '10m', exceptions: 0, status: ['warning', 'Submitted'], due: 'Tue 1 Dec' },
  { id: 'p47', period: '16 – 22 Nov', worked: '41h 05m', expected: '40h', overtime: '1h 05m', exceptions: 0, status: ['success', 'Approved'], due: 'Tue 24 Nov' },
  { id: 'p46', period: '9 – 15 Nov', worked: '38h 40m', expected: '40h', overtime: '—', exceptions: 0, status: ['success', 'Approved'], due: 'Tue 17 Nov' },
];

function Timesheets({ fix9Sent, submitted, flash, onSubmit, onFix, onViewRequests }: {
  fix9Sent: boolean; submitted: string[]; flash: string[];
  onSubmit: (id: string, period: string) => void; onFix: () => void; onViewRequests: () => void;
}) {
  const [week, setWeek] = useState('51');
  const done = (id: string) => submitted.includes(id);
  const overdue = 2 - (fix9Sent ? 1 : 0) - (done('p49') ? 1 : 0);
  const cols: Column<Period>[] = [
    { key: 'period', header: 'Period', primary: true },
    { key: 'worked', header: 'Worked', align: 'right', render: (r) => <span className="tabular-nums">{r.worked}</span> },
    { key: 'expected', header: 'Expected', align: 'right', render: (r) => <span className="tabular-nums text-fg-muted">{r.expected}</span> },
    { key: 'overtime', header: 'Overtime', align: 'right', render: (r) => <span className="tabular-nums">{r.overtime}</span> },
    { key: 'exceptions', header: 'To fix', render: (r) => (r.exceptions ? (fix9Sent ? <Tag tone="sky">Fix sent</Tag> : <Tag tone="rose">{r.exceptions} day</Tag>) : <span className="text-fg-faint">—</span>) },
    { key: 'due', header: 'Due', render: (r) => <span className={r.overdue && !done(r.id) ? 'text-rose-ink' : undefined}>{r.due}</span> },
    { key: 'status', header: 'Status', render: (r) => (done(r.id) ? <StatusPill kind="warning">Submitted</StatusPill> : <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill>) },
  ];
  const lastWeek = week === '50';
  return (
    <>
      <Grid cols="main-side">
        <Card title="Planned vs worked" caption="Hours per day" actions={<Select size="sm" value={week} onChange={setWeek} options={[{ value: '51', label: 'This week · 14–20 Dec' }, { value: '50', label: 'Last week · 7–13 Dec' }]} />}>
          <div key={week} className="animate-fade-in">
            <BarChart
              height="sm"
              mode="grouped"
              highlight={lastWeek ? 2 : 3}
              categories={lastWeek ? ['Mon 7', 'Tue 8', 'Wed 9', 'Thu 10', 'Fri 11'] : ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18']}
              series={[
                { name: 'Planned', color: 'grey', values: lastWeek ? [8, 8, 8, 8, 0] : [8, 8, 8, 8, 8] },
                { name: 'Worked', color: 'chart-1', values: lastWeek ? [8.0, 8.1, 16.2, 9.4, 0] : [7.8, 8.0, 8.3, 0, 0] },
              ]}
              format={(v) => `${v}h`}
            />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Legend items={[{ label: 'Planned', color: 'grey' }, { label: 'Worked', color: 'chart-1' }]} />
            <p className="text-sm text-fg-muted"><span className="font-semibold text-fg">{lastWeek ? '40h 30m' : '24h 03m'}</span> of {lastWeek ? '32h' : '40h so far'}</p>
          </div>
        </Card>
        <Card title="Needs you" caption={overdue ? `${overdue} ${overdue === 1 ? 'thing is' : 'things are'} overdue` : 'You’re all caught up'}>
          <List>
            <ListItem
              leading={<IconBadge icon={<WarningIcon />} tone={fix9Sent ? 'sky' : 'rose'} />}
              title={fix9Sent ? 'Fix for Wed 9 Dec sent' : 'Fix your check-out on Wed 9 Dec'}
              subtitle={fix9Sent ? 'Waiting for Kunle Bello' : 'Blocks the 7 – 13 Dec timesheet'}
              trailing={fix9Sent ? <Button size="sm" variant="tertiary" trailingIcon={<ChevronRightIcon />} onClick={onViewRequests}>View</Button> : <Button size="sm" variant="secondary" onClick={onFix}>Fix</Button>}
            />
            <ListItem
              leading={<IconBadge icon={<CalendarIcon />} tone={done('p49') ? 'green' : 'amber'} />}
              title={done('p49') ? '30 Nov – 6 Dec submitted' : 'Submit 30 Nov – 6 Dec'}
              subtitle={done('p49') ? 'Waiting for approval' : 'Was due Tue 8 Dec'}
              trailing={done('p49') ? <span className="animate-fade-in"><StatusPill kind="warning">Submitted</StatusPill></span> : <Button size="sm" onClick={() => onSubmit('p49', '30 Nov – 6 Dec')}>Submit</Button>}
            />
            <ListItem
              leading={<IconBadge icon={<ClockIcon />} />}
              title="14 – 20 Dec is still open"
              subtitle="Due Tue 22 Dec · 24h 03m so far"
              trailing={<Button size="sm" variant="tertiary" trailingIcon={<ChevronRightIcon />} onClick={() => setWeek('51')}>View</Button>}
            />
          </List>
        </Card>
      </Grid>
      <TableCard footer={<Pagination page={1} pageSize={6} total={24} noun="periods" />}>
        <Table
          columns={cols}
          rows={periods}
          rowKey={(r) => r.id}
          selectable
          flashKeys={flash}
          rowActions={(r) => (
            r.action === 'fix' && !fix9Sent ? <Button size="sm" variant="secondary" onClick={onFix}>Fix</Button>
              : r.action === 'submit' && !done(r.id) ? <Button size="sm" onClick={() => onSubmit(r.id, r.period)}>Submit</Button>
                : <Button size="sm" variant="tertiary" trailingIcon={<ChevronRightIcon />}>View</Button>
          )}
        />
      </TableCard>
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Requests
 * ---------------------------------------------------------------------------------------------- */

function Requests({ rows: all, flash, onNew, onView, onWithdraw }: { rows: RequestRow[]; flash: string[]; onNew: () => void; onView: (r: RequestRow) => void; onWithdraw: (id: string) => void }) {
  const [tab, setTab] = useState('all');
  const [confirm, setConfirm] = useState<RequestRow | null>(null);
  const rows = tab === 'all' ? all : all.filter((r) => r.status === tab);
  const cols: Column<RequestRow>[] = [
    { key: 'date', header: 'Day', primary: true, width: '110px' },
    { key: 'type', header: 'Type', mobileBare: true, render: (r) => <Tag tone={typeTone[r.type]}>{typeLabel(r.type)}</Tag> },
    { key: 'change', header: 'Change', mobileBare: true, render: (r) => <TimeChange from={r.from} to={r.to} /> },
    { key: 'reason', header: 'Reason', mobile: 'hide', render: (r) => <span className="line-clamp-1 text-fg-secondary">{r.reason}</span> },
    { key: 'approver', header: 'Approver', mobile: 'hide', render: (r) => <AvatarLabel name={r.approver} size="xs" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={reqStatus[r.status][0]}>{reqStatus[r.status][1]}</StatusPill> },
  ];
  return (
    <>
      <TableCard
        tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'pending', label: 'Pending' }, { id: 'approved', label: 'Approved' }, { id: 'rejected', label: 'Rejected' }]} />}
        toolbar={<TableToolbar start={<FilterChip label="Type" />} end={<Button size="sm" leadingIcon={<PlusIcon />} onClick={onNew}>New request</Button>} />}
        footer={<Pagination page={1} pageSize={10} total={rows.length} noun="requests" />}
      >
        <Table
          columns={cols}
          rows={rows}
          rowKey={(r) => r.id}
          selectable
          flashKeys={flash}
          onRowClick={onView}
          rowActions={(r) => <ActionMenu label={`${r.date} request`} items={[
            { label: 'View', icon: <EyeIcon />, onSelect: () => onView(r) },
            ...(r.status === 'pending' ? [{ label: 'Withdraw', icon: <TrashIcon />, tone: 'danger' as const, onSelect: () => setConfirm(r) }] : []),
          ]} />}
        />
      </TableCard>
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={() => { if (confirm) onWithdraw(confirm.id); setConfirm(null); }}
        tone="danger"
        title={`Withdraw the request for ${confirm?.date ?? ''}?`}
        description="Kunle Bello won’t see it any more. You can send a new one."
        confirmLabel="Withdraw request"
      />
    </>
  );
}

function RequestDetails({ request: r, onClose, onWithdraw }: { request: RequestRow | null; onClose: () => void; onWithdraw: (id: string) => void }) {
  // Keep showing the last request while the panel slides out.
  const [last, setLast] = useState<RequestRow | null>(r);
  if (r && r !== last) setLast(r);
  const shown = r ?? last;
  return (
    <SidePanel
      open={Boolean(r)}
      onClose={onClose}
      size="sm"
      title={shown ? `${typeLabel(shown.type)} · ${shown.date}` : ''}
      status={shown ? <StatusPill kind={reqStatus[shown.status][0]}>{reqStatus[shown.status][1]}</StatusPill> : undefined}
      footerStart={shown?.status === 'pending' ? <Button variant="destructive" onClick={() => onWithdraw(shown.id)}>Withdraw</Button> : undefined}
      footer={<Button variant="secondary" onClick={onClose}>Close</Button>}
    >
      {shown ? (
        <>
          <PanelSection title="Change">
            <div className="rounded-lg bg-surface-panel p-3"><TimeChange from={shown.from} to={shown.to} /></div>
          </PanelSection>
          <PanelSection title="Details">
            <DescriptionList items={[
              { label: 'Reason', value: shown.reason },
              { label: 'Approver', value: <AvatarLabel name={shown.approver} size="xs" /> },
              { label: 'Sent', value: shown.sent },
            ]} />
          </PanelSection>
        </>
      ) : null}
    </SidePanel>
  );
}

function RequestPanel({ draft, onClose, onSend }: { draft: RequestDraft | null; onClose: () => void; onSend: (r: Omit<RequestRow, 'id' | 'status' | 'sent' | 'approver'>) => void }) {
  const [type, setType] = useState<RequestType>('missed-out');
  const [date, setDate] = useState('');
  const [times, setTimes] = useState<[string, string]>(['08:00', '17:00']);
  const [from, setFrom] = useState<[string, string] | null>(null);
  const [reason, setReason] = useState('');
  const [sending, setSending] = useState(false);
  const [seen, setSeen] = useState<RequestDraft | null>(null);
  if (draft && draft !== seen) { setSeen(draft); setType(draft.type); setDate(draft.date); setTimes(draft.to); setFrom(draft.from); setReason(''); }
  const noRecord = type === 'missing-day' || type === 'outside';
  const ready = Boolean(date) && reason.trim().length > 0;
  const send = () => {
    setSending(true);
    window.setTimeout(() => {
      setSending(false);
      onSend({ date: dayLabel(date), type, from: noRecord ? null : from, to: times, reason: reason.trim() });
      onClose();
    }, 700);
  };
  return (
    <SidePanel
      open={Boolean(draft)}
      onClose={onClose}
      title="New request"
      meta="Goes to Kunle Bello, your manager"
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button disabled={!ready} loading={sending} onClick={send}>Send request</Button></>}
    >
      <div className="flex flex-col gap-4">
        <Select label="What needs fixing?" options={requestTypes} value={type} onChange={(v) => setType(v as RequestType)} />
        <DatePicker label="Day" required value={date} onChange={setDate} max="2026-12-17" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Checked in" type="time" value={times[0]} onChange={(e) => setTimes([e.target.value, times[1]])} />
          <Input label="Checked out" type="time" value={times[1]} onChange={(e) => setTimes([times[0], e.target.value])} />
        </div>
        <div className="rounded-lg bg-surface-panel p-3">
          <p className="mb-2 text-caption font-medium text-fg-muted">Recorded → requested</p>
          <TimeChange from={noRecord ? null : from} to={times} />
        </div>
        <Textarea label="Reason" required placeholder="What happened?" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </SidePanel>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Story
 * ---------------------------------------------------------------------------------------------- */

export const MyAttendanceStory: StoryObj<{ speed: number }> = {
  name: 'My attendance',
  args: { speed: 1 },
  argTypes: {
    speed: {
      name: 'Clock speed',
      description: 'Demo only: how fast the day runs. 1 is real time; 60 runs a minute every second so the hours, ring and shift bar visibly fill.',
      control: { type: 'inline-radio' },
      options: [1, 60, 600],
    },
  },
  render: ({ speed }) => <ToastProvider><MyAttendance key={speed} speed={speed} /></ToastProvider>,
};

// The same screen on a phone (390px). UI Rules › Phones.
export const MyAttendancePhone: StoryObj<{ speed: number }> = { ...MyAttendanceStory, name: 'My attendance · phone', parameters: { ...MyAttendanceStory.parameters, ...onPhone } };
