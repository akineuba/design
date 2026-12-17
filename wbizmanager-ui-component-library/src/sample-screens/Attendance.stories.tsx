import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen } from './shell';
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
import { Popover } from '../components/Popover/Popover';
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
import { ActivityTimeline } from '../components/Timeline/Timeline';
import { LineChart } from '../components/Charts/LineChart';
import { BarChart } from '../components/Charts/BarChart';
import { DayStrip, type Day } from '../components/Charts/DayStrip';
import { Legend } from '../components/Legend/Legend';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { RingProgress } from '../components/RingProgress/RingProgress';
import { LiveTimer } from '../components/LiveTimer/LiveTimer';
import { GeofenceMap, LocationAccuracy } from '../components/GeofenceMap/GeofenceMap';
import { SelfieCapture } from '../components/SelfieCapture/SelfieCapture';
import { SelfieCamera, type SelfieCameraStep } from '../components/SelfieCamera/SelfieCamera';
import { ChoiceTiles } from '../components/ChoiceTiles/ChoiceTiles';
import { TimeChange } from '../components/TimeChange/TimeChange';
import {
  BriefcaseIcon, BuildingIcon, CalendarIcon, ChevronRightIcon, ClockIcon, CoffeeIcon, DeviceIcon, DownloadIcon, EyeIcon,
  FingerprintIcon, HelpIcon, HomeIcon, LaptopIcon, LogInIcon, LogOutIcon, PlusIcon, RefreshIcon, ShieldIcon, TrashIcon, WarningIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Attendance', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

// Ada Okafor, Lagos HQ, shift 08:00–17:00 with a 1-hour unpaid break (8h expected). "Today" is
// Thursday 17 December 2026.

type Tab = 'today' | 'history' | 'timesheets' | 'requests';
type ClockState = 'out' | 'late' | 'outside' | 'on' | 'break' | 'done';

const modes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'client', label: 'Client site', icon: <BriefcaseIcon /> },
];
const modeIcon: Record<string, ReactNode> = { Office: <BuildingIcon />, Home: <HomeIcon />, 'Client site': <BriefcaseIcon /> };
const sourceIcon: Record<string, ReactNode> = { Mobile: <DeviceIcon />, Web: <LaptopIcon />, Device: <FingerprintIcon /> };

/* ------------------------------------------------------------------------------------------------
 * Shell: header, How it works, privacy, page tabs
 * ---------------------------------------------------------------------------------------------- */

function HowItWorks() {
  const steps: [ReactNode, string][] = [
    [<BuildingIcon />, 'Pick where you’re working. Office check-ins must be inside your site’s geofence.'],
    [<ClockIcon />, 'Take a quick selfie, then Check in. Late? Pick a reason.'],
    [<CoffeeIcon />, 'Start and end breaks from the same card. Unpaid breaks don’t count as worked time.'],
    [<WarningIcon />, 'Forgot to check out? You’re checked out at 23:59 and can fix it in Requests.'],
  ];
  return (
    <Popover
      align="end"
      width="wide"
      title="How check-in works"
      trigger={({ toggle, open }) => <Button variant="secondary" leadingIcon={<HelpIcon />} onClick={toggle} aria-expanded={open}>How it works</Button>}
    >
      <ol className="flex flex-col gap-3">
        {steps.map(([icon, text], i) => (
          <li key={i} className="flex gap-2.5">
            <IconBadge icon={icon} />
            <p className="pt-0.5 text-base text-fg-secondary">{text}</p>
          </li>
        ))}
      </ol>
    </Popover>
  );
}

function PrivacyPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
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
          <DescriptionList items={[
            { label: 'Given', value: '16 Dec 2026' },
            { label: 'Review due', value: '16 Dec 2027' },
          ]} />
        </PanelSection>
      </SidePanel>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => { setConfirm(false); onClose(); }}
        tone="danger"
        title="Withdraw consent?"
        description="You won’t be able to check in until you give consent again. Records you already have are kept for 12 months."
        confirmLabel="Withdraw consent"
      />
    </>
  );
}

function MyAttendance({ initialTab = 'today', clock = 'on', requestOpen = false, camera }: { initialTab?: Tab; clock?: ClockState; requestOpen?: boolean; camera?: SelfieCameraStep }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [privacy, setPrivacy] = useState(false);
  const [request, setRequest] = useState<RequestDraft | null>(requestOpen ? { type: 'missed-out', date: '2026-12-09', from: ['07:49', '23:59'], to: ['07:49', '17:15'] } : null);
  const openRequest = (d: RequestDraft) => setRequest(d);
  return (
    <ToastProvider>
      <Screen page="human-resources/my-attendance" crumbs={[{ label: 'HR' }, { label: 'My attendance' }]}>
        <Page entrance="human-resources/my-attendance">
          <PageHeader
            title="My attendance"
            description="Thursday, 17 December 2026 · Shift 08:00 – 17:00 · Lagos HQ"
            actions={<>
              <HowItWorks />
              <ActionMenu label="My attendance" items={[
                { label: 'Privacy & consent', icon: <ShieldIcon />, onSelect: () => setPrivacy(true) },
                { label: 'Download my records', icon: <DownloadIcon /> },
              ]} />
            </>}
          />
          <PageTabs
            value={tab}
            onChange={(t) => setTab(t as Tab)}
            items={[{ id: 'today', label: 'Today' }, { id: 'history', label: 'History' }, { id: 'timesheets', label: 'Timesheets' }, { id: 'requests', label: 'Requests' }]}
          />
          {tab === 'today' && <Today initial={clock} camera={camera} onRequest={openRequest} />}
          {tab === 'history' && <History onFix={openRequest} />}
          {tab === 'timesheets' && <Timesheets onFix={openRequest} />}
          {tab === 'requests' && <Requests onNew={() => openRequest({ type: 'missing-day', date: '', from: null, to: ['08:00', '17:00'] })} />}
        </Page>
      </Screen>
      <RequestPanel draft={request} onClose={() => setRequest(null)} />
      <PrivacyPanel open={privacy} onClose={() => setPrivacy(false)} />
    </ToastProvider>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Today
 * ---------------------------------------------------------------------------------------------- */

const lateReasons = ['Traffic', 'Public transport delay', 'Personal emergency', 'Medical appointment', 'Family responsibility', 'Weather', 'Vehicle issue', 'Other'].map((l) => ({ value: l.toLowerCase(), label: l }));

function Today({ initial, camera, onRequest }: { initial: ClockState; camera?: SelfieCameraStep; onRequest: (d: RequestDraft) => void }) {
  const [cameraOpen, setCameraOpen] = useState(Boolean(camera));
  const toast = useToast();
  const [state, setState] = useState<ClockState>(initial);
  const [mode, setMode] = useState('office');
  const [selfie, setSelfie] = useState<string | undefined>(initial === 'out' ? 'demo' : undefined);
  const [reason, setReason] = useState<string>();

  const clockedIn = state === 'on' || state === 'break' || state === 'done';
  const late = state === 'late';
  const outside = state === 'outside' && mode === 'office';
  const ready = Boolean(selfie) && (!late || Boolean(reason)) && !outside;

  const status: Record<ClockState, [StatusKind, string]> = {
    out: ['neutral', 'Not checked in'],
    late: ['warning', 'Late · shift started 08:00'],
    outside: ['danger', 'Outside the geofence'],
    on: ['success', 'On the clock'],
    break: ['info', 'On a break · since 12:30'],
    done: ['neutral', 'Checked out · 17:06'],
  };
  const seconds = { out: 0, late: 0, outside: 0, on: 6 * 3600 + 24 * 60 + 12, break: 4 * 3600 + 32 * 60, done: 8 * 3600 + 8 * 60 }[state];
  const hours = seconds / 3600;

  const checkIn = () => { setState('on'); toast({ title: 'Checked in at 09:24', description: 'Office · Lagos HQ' }); };
  const checkOut = () => { setState('done'); toast({ title: 'Checked out at 17:06', description: '8h 08m worked today' }); };

  return (
    <Grid cols="main-side">
      <Stack>
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <StatusPill kind={status[state][0]}>{status[state][1]}</StatusPill>
              <div className="mt-3"><LiveTimer key={state} seconds={seconds} running={state === 'on'} /></div>
              <p className="mt-1.5 text-sm text-fg-muted">
                {clockedIn ? <>Checked in 07:58 · {modes.find((m) => m.value === mode)?.label} · on time</> : 'Time on the clock today'}
              </p>
            </div>
            {clockedIn && state !== 'done' && (
              <div className="flex gap-2">
                {state === 'on'
                  ? <Button variant="secondary" leadingIcon={<CoffeeIcon />} onClick={() => setState('break')}>Start break</Button>
                  : <Button variant="secondary" leadingIcon={<CoffeeIcon />} onClick={() => setState('on')}>End break</Button>}
                <Button leadingIcon={<LogOutIcon />} onClick={checkOut}>Check out</Button>
              </div>
            )}
          </div>

          {!clockedIn && (
            <div className="mt-4 flex flex-col gap-4 border-t border-line-subtle pt-4">
              <ChoiceTiles aria-label="Where are you working today" options={modes} value={mode} onChange={setMode} />
              {outside && (
                <Callout
                  kind="danger"
                  title="You’re 240 m outside Lagos HQ"
                  action={<Button size="sm" variant="secondary" onClick={() => onRequest({ type: 'outside', date: '2026-12-17', from: null, to: ['09:24', '17:00'] })}>Request override</Button>}
                >
                  Move closer and refresh your location, or ask your manager to approve this check-in.
                </Callout>
              )}
              <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
                <SelfieCapture src={selfie} takenAt="Taken at 09:23" onCapture={() => setCameraOpen(true)} onRetake={() => setCameraOpen(true)} />
                {late && <Select label="Why are you late?" required placeholder="Choose a reason" options={lateReasons} value={reason} onChange={setReason} />}
              </div>
              <Input placeholder="Add a note for your manager (optional)" aria-label="Note for your manager" />
              <SelfieCamera open={cameraOpen} demo initialStep={camera} stamp="09:23 · Lagos HQ" onClose={() => setCameraOpen(false)} onUse={(src) => { setSelfie(src); setCameraOpen(false); }} />
              <Button fullWidth leadingIcon={<LogInIcon />} disabled={!ready} onClick={checkIn}>Check in</Button>
            </div>
          )}

          {clockedIn && (
            <div className="mt-auto pt-5">
              <div className="mb-2 flex items-center justify-between text-caption text-fg-muted">
                <span>Your shift</span>
                <Legend items={[{ label: 'Worked', color: 'chart-1' }, { label: 'Break', color: 'amber' }, { label: 'Left', color: 'grey' }]} />
              </div>
              <BreakdownBar
                legend="none"
                segments={state === 'done'
                  ? [{ label: 'Worked', value: 272, color: 'chart-1' }, { label: 'Break', value: 30, color: 'amber' }, { label: 'Worked', value: 216, color: 'chart-1' }]
                  : state === 'break'
                    ? [{ label: 'Worked', value: 272, color: 'chart-1' }, { label: 'Break', value: 30, color: 'amber' }, { label: 'Left', value: 238, color: 'grey' }]
                    : [{ label: 'Worked', value: 272, color: 'chart-1' }, { label: 'Break', value: 30, color: 'amber' }, { label: 'Worked', value: 112, color: 'chart-1' }, { label: 'Left', value: 126, color: 'grey' }]}
              />
              <div className="mt-1.5 flex justify-between text-2xs tabular-nums text-fg-faint"><span>Check-in 07:58</span><span>{state === 'done' ? 'Checked out 17:06' : 'Shift ends 17:00'}</span></div>
            </div>
          )}

          {state === 'done' && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-line-subtle pt-4 text-base text-fg-secondary">
              <span>You’re done for today. See you tomorrow at 08:00.</span>
              <Button size="sm" variant="tertiary" onClick={() => onRequest({ type: 'wrong-times', date: '2026-12-17', from: ['07:58', '17:06'], to: ['07:58', '17:06'] })}>Something wrong?</Button>
            </div>
          )}
        </Card>

        <Grid cols="2">
          <Card title="Hours checked in today">
            <div className="flex flex-1 items-center gap-5 pt-2">
              <RingProgress size="lg" value={hours} max={8} icon={<ClockIcon />} label={`${Math.round((hours / 8) * 100)}%`} aria-label="Hours checked in today" />
              <div>
                <p className="text-[30px] font-semibold leading-none tracking-tight text-fg tabular-nums">{Math.floor(hours)}h {String(Math.round((hours % 1) * 60)).padStart(2, '0')}m</p>
                <p className="mt-1 text-base text-fg-muted">of 8h expected</p>
                <p className="mt-3 flex items-center gap-1.5 text-sm text-fg-muted">
                  <span className={state === 'on' ? 'size-dot rounded-full bg-green-fill' : 'size-dot rounded-full bg-grey-fill'} />
                  {state === 'on' ? 'Live · updated just now' : state === 'break' ? 'Paused for your break' : clockedIn ? 'Final for today' : 'Starts when you check in'}
                </p>
              </div>
            </div>
          </Card>
          {clockedIn ? (
            <Card title="Today">
              <ActivityTimeline events={[
                { icon: <LogInIcon />, tone: 'green', title: 'Checked in', meta: 'Office · Mobile · on time', time: '07:58' },
                { icon: <CoffeeIcon />, tone: 'amber', title: 'Break', meta: state === 'break' ? 'In progress' : '30 min · unpaid', time: '12:30' },
                ...(state === 'break' ? [] : [{ icon: <LogInIcon />, title: 'Back from break', meta: 'Office', time: '13:00' }]),
                ...(state === 'done' ? [{ icon: <LogOutIcon />, title: 'Checked out', meta: '8h 08m worked', time: '17:06' }] : []),
              ]} />
            </Card>
          ) : (
            <Card title="This week" caption="14 – 20 Dec">
              <DayStrip days={(['present', 'present', 'present', 'upcoming', 'upcoming', 'off', 'off'] as const).map((status, i) => ({ label: 'MTWTFSS'[i], status }))} legend={false} />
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
        actions={<Button size="sm" variant="tertiary" leadingIcon={<RefreshIcon />}>Refresh</Button>}
      >
        <GeofenceMap
          site={mode === 'office' ? 'Lagos HQ' : mode === 'home' ? 'Home' : 'Client site'}
          status={mode !== 'office' ? 'remote' : state === 'outside' ? 'outside' : 'inside'}
          distance="240 m away"
          person={{ name: 'Ada Okafor', time: clockedIn ? '07:58' : '09:23' }}
        />
        <LocationAccuracy
          className="p-3.5"
          metres={state === 'outside' ? 62 : 35}
          meta={state === 'outside' ? 'Best of 3 · 1 min ago' : 'Best of 4 · just now'}
          address={state === 'outside' ? 'Town Planning Way, Ilupeju, Lagos' : 'Oduwobi Street, Ilupeju, Mushin, Lagos'}
          coords={state === 'outside' ? '6.551920, 3.357441' : '6.549790, 3.360002'}
        />
      </Card>
    </Grid>
  );
}

/* ------------------------------------------------------------------------------------------------
 * History
 * ---------------------------------------------------------------------------------------------- */

interface DayRow { id: string; date: string; mode?: string; source?: string; in?: string; out?: string; auto?: boolean; hours: string; status: [StatusKind, string]; flag?: [('amber' | 'rose' | 'violet' | 'sky'), string]; fix?: RequestDraft }
const historyRows: DayRow[] = [
  { id: '17', date: 'Thu 17 Dec', mode: 'Office', source: 'Mobile', in: '07:58', hours: '6h 24m', status: ['info', 'On the clock'] },
  { id: '16', date: 'Wed 16 Dec', mode: 'Office', source: 'Device', in: '07:52', out: '17:08', hours: '8h 16m', status: ['success', 'On time'] },
  { id: '15', date: 'Tue 15 Dec', mode: 'Home', source: 'Web', in: '08:03', out: '17:01', hours: '7h 58m', status: ['success', 'On time'] },
  { id: '14', date: 'Mon 14 Dec', mode: 'Office', source: 'Device', in: '08:41', out: '17:30', hours: '7h 49m', status: ['warning', 'Late'], flag: ['amber', 'Late 41m · Traffic'] },
  { id: '11', date: 'Fri 11 Dec', hours: '—', status: ['violet', 'Annual leave'] },
  { id: '10', date: 'Thu 10 Dec', mode: 'Client site', source: 'Mobile', in: '07:55', out: '18:20', hours: '9h 25m', status: ['success', 'On time'], flag: ['violet', 'Overtime 1h 25m'] },
  { id: '9', date: 'Wed 9 Dec', mode: 'Office', source: 'Device', in: '07:49', out: '23:59', auto: true, hours: '16h 10m', status: ['danger', 'Needs fixing'], flag: ['rose', 'No check-out'], fix: { type: 'missed-out', date: '2026-12-09', from: ['07:49', '23:59'], to: ['07:49', '17:15'] } },
  { id: '8', date: 'Tue 8 Dec', mode: 'Office', source: 'Device', in: '07:57', out: '17:02', hours: '8h 05m', status: ['success', 'On time'] },
  { id: '7', date: 'Mon 7 Dec', mode: 'Office', source: 'Mobile', in: '08:02', out: '17:00', hours: '7h 58m', status: ['success', 'On time'] },
];

const december: Day[] = Array.from({ length: 23 }, (_, i) => {
  const d = i + 1;
  const dow = (d + 1) % 7; // 1 Dec 2026 is a Tuesday: 0 = Sunday
  const status: Day['status'] = dow === 0 || dow === 6 ? 'off' : d > 17 ? 'upcoming' : d === 11 ? 'leave' : d === 14 || d === 3 ? 'late' : 'present';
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

function History({ onFix }: { onFix: (d: RequestDraft) => void }) {
  const [tab, setTab] = useState('all');
  const [month, setMonth] = useState('dec');
  const rows = tab === 'flagged' ? historyRows.filter((r) => r.flag || r.fix) : historyRows;
  const cols: Column<DayRow>[] = [
    { key: 'date', header: 'Date', primary: true, width: '120px' },
    { key: 'mode', header: 'Where', render: (r) => (r.mode ? <span className="inline-flex items-center gap-1.5"><span className="size-icon text-fg-muted">{modeIcon[r.mode]}</span>{r.mode}</span> : <span className="text-fg-faint">—</span>) },
    { key: 'source', header: 'Source', render: (r) => (r.source ? <span className="inline-flex items-center gap-1.5 text-fg-muted"><span className="size-icon-sm">{sourceIcon[r.source]}</span>{r.source}</span> : null) },
    { key: 'in', header: 'In', render: (r) => <span className="tabular-nums">{r.in ?? '—'}</span> },
    { key: 'out', header: 'Out', render: (r) => (r.auto ? <span className="tabular-nums text-rose-ink">{r.out} · auto</span> : <span className="tabular-nums">{r.out ?? '—'}</span>) },
    { key: 'hours', header: 'Hours', align: 'right', render: (r) => <span className="tabular-nums">{r.hours}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
    { key: 'flag', header: 'Note', render: (r) => (r.flag ? <Tag tone={r.flag[0]}>{r.flag[1]}</Tag> : null) },
  ];
  return (
    <>
      <Grid cols="main-side">
        <Card
          title="Attendance · December"
          actions={<Select size="sm" value={month} onChange={setMonth} options={[{ value: 'dec', label: 'December 2026' }, { value: 'nov', label: 'November 2026' }]} />}
        >
          <div className="grid grid-cols-3 gap-4 pb-4 pt-1">
            <BigFigure value="100" unit="%" label="Present" />
            <BigFigure value="8.1" unit="h" label="Avg. hours" />
            <BigFigure value="3.4" unit="h" label="Overtime" />
          </div>
          <LineChart
            height="sm"
            categories={['1', '2', '3', '4', '7', '8', '9', '10', '14', '15', '16', '17']}
            series={[
              { name: 'Worked', values: [8.1, 8.2, 7.6, 8.0, 8.0, 8.1, 8.0, 9.4, 7.8, 8.0, 8.3, 6.4] },
              { name: 'Expected', values: Array(12).fill(8), color: 'grey', dashed: true },
            ]}
            format={(v) => `${v}h`}
          />
        </Card>
        <Card title="Punctuality" caption="December · 12 working days">
          <div className="flex items-center gap-5 py-1">
            <RingProgress value={10} max={12} label="83%" aria-label="On-time check-ins" />
            <div>
              <p className="text-xl font-semibold text-fg tabular-nums">10 of 12</p>
              <p className="text-base text-fg-muted">days on time</p>
              <p className="mt-2 text-sm text-fg-muted">Avg. check-in <span className="font-medium text-fg">07:59</span></p>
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
          rowActions={(r) => (r.fix
            ? <Button size="sm" variant="secondary" onClick={() => onFix(r.fix!)}>Fix</Button>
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
  { id: 'p51', period: '14 – 20 Dec', worked: '30h 27m', expected: '40h', overtime: '—', exceptions: 0, status: ['info', 'Open'], due: 'Tue 22 Dec' },
  { id: 'p50', period: '7 – 13 Dec', worked: '40h 30m', expected: '32h', overtime: '1h 25m', exceptions: 1, status: ['neutral', 'Draft'], due: 'Tue 15 Dec', overdue: true, action: 'fix' },
  { id: 'p49', period: '30 Nov – 6 Dec', worked: '39h 50m', expected: '40h', overtime: '—', exceptions: 0, status: ['neutral', 'Draft'], due: 'Tue 8 Dec', overdue: true, action: 'submit' },
  { id: 'p48', period: '23 – 29 Nov', worked: '40h 10m', expected: '40h', overtime: '10m', exceptions: 0, status: ['warning', 'Submitted'], due: 'Tue 1 Dec' },
  { id: 'p47', period: '16 – 22 Nov', worked: '41h 05m', expected: '40h', overtime: '1h 05m', exceptions: 0, status: ['success', 'Approved'], due: 'Tue 24 Nov' },
  { id: 'p46', period: '9 – 15 Nov', worked: '38h 40m', expected: '40h', overtime: '—', exceptions: 0, status: ['success', 'Approved'], due: 'Tue 17 Nov' },
];

function Timesheets({ onFix }: { onFix: (d: RequestDraft) => void }) {
  const toast = useToast();
  const [submitted, setSubmitted] = useState<string[]>([]);
  const [week, setWeek] = useState('51');
  const submit = (id: string, period: string) => { setSubmitted((s) => [...s, id]); toast({ title: `Timesheet for ${period} submitted`, description: 'Sent to Kunle Bello for approval' }); };
  const fix9 = () => onFix({ type: 'missed-out', date: '2026-12-09', from: ['07:49', '23:59'], to: ['07:49', '17:15'] });
  const cols: Column<Period>[] = [
    { key: 'period', header: 'Period', primary: true },
    { key: 'worked', header: 'Worked', align: 'right', render: (r) => <span className="tabular-nums">{r.worked}</span> },
    { key: 'expected', header: 'Expected', align: 'right', render: (r) => <span className="tabular-nums text-fg-muted">{r.expected}</span> },
    { key: 'overtime', header: 'Overtime', align: 'right', render: (r) => <span className="tabular-nums">{r.overtime}</span> },
    { key: 'exceptions', header: 'To fix', render: (r) => (r.exceptions ? <Tag tone="rose">{r.exceptions} day</Tag> : <span className="text-fg-faint">—</span>) },
    { key: 'due', header: 'Due', render: (r) => <span className={r.overdue && !submitted.includes(r.id) ? 'text-rose-ink' : undefined}>{r.due}</span> },
    { key: 'status', header: 'Status', render: (r) => (submitted.includes(r.id) ? <StatusPill kind="warning">Submitted</StatusPill> : <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill>) },
  ];
  return (
    <>
      <Grid cols="main-side">
        <Card
          title="Planned vs worked"
          caption="Hours per day"
          actions={<Select size="sm" value={week} onChange={setWeek} options={[{ value: '51', label: 'This week · 14–20 Dec' }, { value: '50', label: 'Last week · 7–13 Dec' }]} />}
        >
          <BarChart
            height="sm"
            mode="grouped"
            highlight={3}
            categories={['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18']}
            series={[{ name: 'Planned', color: 'grey', values: [8, 8, 8, 8, 8] }, { name: 'Worked', color: 'chart-1', values: [7.8, 8.0, 8.3, 6.4, 0] }]}
            format={(v) => `${v}h`}
          />
          <div className="mt-3 flex items-center justify-between">
            <Legend items={[{ label: 'Planned', color: 'grey' }, { label: 'Worked', color: 'chart-1' }]} />
            <p className="text-sm text-fg-muted"><span className="font-semibold text-fg">30h 27m</span> of 40h so far</p>
          </div>
        </Card>
        <Card title="Needs you" caption="2 things are overdue">
          <List>
            <ListItem
              leading={<IconBadge icon={<WarningIcon />} tone="rose" />}
              title="Fix your check-out on Wed 9 Dec"
              subtitle="Blocks the 7 – 13 Dec timesheet"
              trailing={<Button size="sm" variant="secondary" onClick={fix9}>Fix</Button>}
            />
            <ListItem
              leading={<IconBadge icon={<CalendarIcon />} tone="amber" />}
              title="Submit 30 Nov – 6 Dec"
              subtitle="Was due Tue 8 Dec"
              trailing={submitted.includes('p49') ? <StatusPill kind="warning">Submitted</StatusPill> : <Button size="sm" onClick={() => submit('p49', '30 Nov – 6 Dec')}>Submit</Button>}
            />
            <ListItem
              leading={<IconBadge icon={<ClockIcon />} />}
              title="14 – 20 Dec is still open"
              subtitle="Due Tue 22 Dec · 30h 27m so far"
              trailing={<Button size="sm" variant="tertiary" trailingIcon={<ChevronRightIcon />}>View</Button>}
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
          rowActions={(r) => (
            r.action === 'fix' ? <Button size="sm" variant="secondary" onClick={fix9}>Fix</Button>
              : r.action === 'submit' && !submitted.includes(r.id) ? <Button size="sm" onClick={() => submit(r.id, r.period)}>Submit</Button>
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

type RequestType = 'missed-out' | 'missing-day' | 'wrong-times' | 'outside';
const requestTypes: { value: RequestType; label: string }[] = [
  { value: 'missed-out', label: 'Missed check-out' },
  { value: 'missing-day', label: 'Missing day' },
  { value: 'wrong-times', label: 'Wrong times' },
  { value: 'outside', label: 'Outside the geofence' },
];
const typeTone: Record<RequestType, 'rose' | 'sky' | 'amber' | 'violet'> = { 'missed-out': 'rose', 'missing-day': 'sky', 'wrong-times': 'amber', outside: 'violet' };

interface RequestDraft { type: RequestType; date: string; from: [string, string] | null; to: [string, string] }
interface RequestRow { id: string; date: string; type: RequestType; from: [string, string] | null; to: [string, string]; reason: string; approver: string; status: 'pending' | 'approved' | 'rejected'; sent: string }
const requests: RequestRow[] = [
  { id: 'r6', date: 'Wed 9 Dec', type: 'missed-out', from: ['07:49', '23:59'], to: ['07:49', '17:15'], reason: 'Left at 17:15, forgot to check out', approver: 'Kunle Bello', status: 'pending', sent: 'Today' },
  { id: 'r5', date: 'Thu 26 Nov', type: 'missing-day', from: null, to: ['08:05', '17:06'], reason: 'Phone battery died at the gate', approver: 'Kunle Bello', status: 'pending', sent: '27 Nov' },
  { id: 'r4', date: 'Tue 24 Nov', type: 'missing-day', from: null, to: ['08:00', '17:00'], reason: 'Biometric device was offline', approver: 'Kunle Bello', status: 'approved', sent: '24 Nov' },
  { id: 'r3', date: 'Mon 23 Nov', type: 'wrong-times', from: ['10:33', '00:59'], to: ['10:33', '17:30'], reason: 'Checked out on the wrong day', approver: 'Kunle Bello', status: 'approved', sent: '24 Nov' },
  { id: 'r2', date: 'Tue 20 Oct', type: 'missed-out', from: ['14:51', '00:59'], to: ['14:51', '17:04'], reason: 'Forgot to check out', approver: 'Kunle Bello', status: 'rejected', sent: '21 Oct' },
  { id: 'r1', date: 'Thu 13 Aug', type: 'outside', from: null, to: ['08:10', '17:00'], reason: 'Working from the Ikeja warehouse', approver: 'Halima Musa', status: 'approved', sent: '13 Aug' },
];
const reqStatus: Record<RequestRow['status'], [StatusKind, string]> = { pending: ['warning', 'Pending'], approved: ['success', 'Approved'], rejected: ['danger', 'Rejected'] };

function Requests({ onNew }: { onNew: () => void }) {
  const [tab, setTab] = useState('pending');
  const rows = tab === 'all' ? requests : requests.filter((r) => r.status === tab);
  const cols: Column<RequestRow>[] = [
    { key: 'date', header: 'Day', primary: true, width: '110px' },
    { key: 'type', header: 'Type', render: (r) => <Tag tone={typeTone[r.type]}>{requestTypes.find((t) => t.value === r.type)?.label}</Tag> },
    { key: 'change', header: 'Change', render: (r) => <TimeChange from={r.from} to={r.to} /> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="line-clamp-1 text-fg-secondary">{r.reason}</span> },
    { key: 'approver', header: 'Approver', render: (r) => <AvatarLabel name={r.approver} size="xs" /> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={reqStatus[r.status][0]}>{reqStatus[r.status][1]}</StatusPill> },
  ];
  return (
    <TableCard
      tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'pending', label: 'Pending' }, { id: 'approved', label: 'Approved' }, { id: 'rejected', label: 'Rejected' }, { id: 'all', label: 'All' }]} />}
      toolbar={<TableToolbar start={<FilterChip label="Type" />} end={<Button size="sm" leadingIcon={<PlusIcon />} onClick={onNew}>New request</Button>} />}
      footer={<Pagination page={1} pageSize={10} total={rows.length} noun="requests" />}
    >
      <Table
        columns={cols}
        rows={rows}
        rowKey={(r) => r.id}
        selectable
        rowActions={(r) => <ActionMenu label={`${r.date} request`} items={[{ label: 'View', icon: <EyeIcon /> }, ...(r.status === 'pending' ? [{ label: 'Withdraw', icon: <TrashIcon />, tone: 'danger' as const }] : [])]} />}
      />
    </TableCard>
  );
}

function RequestPanel({ draft, onClose }: { draft: RequestDraft | null; onClose: () => void }) {
  const toast = useToast();
  const [type, setType] = useState<RequestType>('missed-out');
  const [date, setDate] = useState('');
  const [times, setTimes] = useState<[string, string]>(['08:00', '17:00']);
  const [from, setFrom] = useState<[string, string] | null>(null);
  const [seen, setSeen] = useState<RequestDraft | null>(null);
  if (draft && draft !== seen) { setSeen(draft); setType(draft.type); setDate(draft.date); setTimes(draft.to); setFrom(draft.from); }
  const submit = () => { onClose(); toast({ title: 'Request sent', description: 'Kunle Bello will review it. You’ll get a notification.' }); };
  return (
    <SidePanel
      open={Boolean(draft)}
      onClose={onClose}
      title="New request"
      meta="Goes to Kunle Bello, your manager"
      footer={<><Button variant="destructive" onClick={onClose}>Cancel</Button><Button onClick={submit}>Send request</Button></>}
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
          <TimeChange from={type === 'missing-day' || type === 'outside' ? null : from} to={times} />
        </div>
        <Textarea label="Reason" required placeholder="What happened?" rows={3} />
        {type === 'outside' && <SelfieCapture />}
      </div>
    </SidePanel>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Stories
 * ---------------------------------------------------------------------------------------------- */

export const TodayOnTheClock: Story = { name: 'Today · on the clock', render: () => <MyAttendance clock="on" /> };
export const TodayLate: Story = { name: 'Today · checking in late', render: () => <MyAttendance clock="late" /> };
export const TodayOutside: Story = { name: 'Today · outside the geofence', render: () => <MyAttendance clock="outside" /> };
export const TodaySelfie: Story = { name: 'Today · taking a selfie', render: () => <MyAttendance clock="late" camera="live" /> };
export const TodaySelfieReview: Story = { name: 'Today · selfie review', render: () => <MyAttendance clock="late" camera="review" /> };
export const TodayBreak: Story = { name: 'Today · on a break', render: () => <MyAttendance clock="break" /> };
export const TodayDone: Story = { name: 'Today · checked out', render: () => <MyAttendance clock="done" /> };
export const HistoryStory: Story = { name: 'History', render: () => <MyAttendance initialTab="history" /> };
export const TimesheetsStory: Story = { name: 'Timesheets', render: () => <MyAttendance initialTab="timesheets" /> };
export const RequestsStory: Story = { name: 'Requests', render: () => <MyAttendance initialTab="requests" /> };
export const RequestPanelStory: Story = { name: 'Requests · fix a check-out', render: () => <MyAttendance initialTab="requests" requestOpen /> };
