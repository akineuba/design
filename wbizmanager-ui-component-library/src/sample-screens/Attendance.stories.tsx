import { cx } from '../utils/cx';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';
import { Tour, type TourStep } from '../components/Tour/Tour';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { onPhone } from './shell';
import { Screen } from './shell';
import { Page, Grid } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Card } from '../components/Card/Card';
import { Button } from '../components/Button/Button';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { LiveTimer } from '../components/LiveTimer/LiveTimer';
import { SelfieCapture } from '../components/SelfieCapture/SelfieCapture';
import { SelfieCamera } from '../components/SelfieCamera/SelfieCamera';
import { Modal } from '../components/Modal/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { Legend } from '../components/Legend/Legend';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { Table } from '../components/Table/Table';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import { Select } from '../components/Select/Select';
import { Input, Textarea } from '../components/Input/Input';
import { SidePanel, PanelSection } from '../components/SidePanel/SidePanel';
import { TimeChange } from '../components/TimeChange/TimeChange';
import { ActivityTimeline } from '../components/Timeline/Timeline';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ChoiceTiles } from '../components/ChoiceTiles/ChoiceTiles';
import {
  BuildingIcon, ClockIcon, CoffeeIcon, HomeIcon, LogInIcon,
  HelpIcon, BriefcaseIcon, LocateIcon, WarningIcon, DownloadIcon, 
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Attendance', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

const PAGE = 'home/my-attendance';
const crumbs = [{ label: 'Home' }, { label: 'My attendance' }];
const sub = 'Thursday, 17 December 2026 · Shift 08:00 – 17:00 · Lagos HQ';

/* ------------------------------------------------------------------------------------------------
 * My attendance: one interactive screen. Header with Clock in, a Today card (live timer, 8-hour bar,
 * breaks), month summary cards, the days table with search + Filters, the clock-in dialog (where,
 * location, selfie, late reason), clock-out confirmation, a side panel to fix a missed day, and the
 * How it works tour.
 * ---------------------------------------------------------------------------------------------- */

type Day = { d: string; where: string; s: [StatusKind, string]; inAt: string; outAt: string; h: string; fix?: boolean };
const days: Day[] = [
  { d: 'Thu 17 Dec', where: 'Lagos HQ', s: ['neutral', 'Not clocked in'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Wed 16 Dec', where: 'Lagos HQ', s: ['danger', 'Missed clock-out'], inAt: '08:02', outAt: '—', h: '—', fix: true },
  { d: 'Tue 15 Dec', where: 'Lagos HQ', s: ['warning', 'Late 41m'], inAt: '08:41', outAt: '17:10', h: '7h 29m' },
  { d: 'Mon 14 Dec', where: 'Home', s: ['violet', 'Remote'], inAt: '07:56', outAt: '17:04', h: '8h 23m' },
  { d: 'Fri 11 Dec', where: '—', s: ['info', 'On leave'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Thu 10 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:58', outAt: '17:02', h: '8h 19m' },
  { d: 'Wed 9 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:51', outAt: '17:00', h: '8h 24m' },
  { d: 'Tue 8 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:55', outAt: '17:06', h: '8h 26m' },
];
const modes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'client', label: 'Client site', icon: <BriefcaseIcon /> },
];
const lateReasons = ['Traffic', 'Public transport delay', 'Personal emergency', 'Medical appointment', 'Family responsibility', 'Weather', 'Vehicle issue', 'Other'].map((l) => ({ value: l, label: l }));
const statuses = ['Present', 'Late', 'Remote', 'On leave', 'Missed clock-out', 'Not clocked in'].map((l) => ({ value: l, label: l }));
const tourSteps: TourStep[] = [
  { target: 'att-checkin', title: 'Clock in', body: 'Clock in here when you start work. Pick where you’re working, take a quick selfie and, if you’re late, say why. Once you’re in, this button turns into Clock out.' },
  { target: 'att-today', title: 'Your hours today', body: 'The timer runs while you’re on the clock and pauses on a break. The bar shows how much of your 8 hours you’ve done.' },
  { target: 'att-cards', title: 'Your month at a glance', body: 'How many days you were present, late, remote or on leave in December. Tap a card to show only those days.' },
  { target: 'att-filters', title: 'Find a day', body: 'Search for a day, or use Filters to show only a status or where you worked. Download saves what you see.' },
  { target: 'att-table', title: 'Every day, one line', body: 'Each day shows its status, where you worked, when you clocked in and out, and the hours you worked.' },
  { selector: '[data-tour="att-fix"]', title: 'Fix a missed day', body: 'Days with a problem are marked in red. Click the row to see what happened and send a fix for approval.' },
];

type Phase = 'off' | 'on' | 'break' | 'done';
const SHIFT = 8 * 3600;
const hm = (sec: number) => `${Math.floor(sec / 3600)}h ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}m`;

function MyAttendance() {
  const toast = useToast();
  const [rows, setRows] = useState(days);
  // Today's clock: worked and break seconds tick in the parent so the timer and the bar agree.
  const [phase, setPhase] = useState<Phase>('off');
  const [worked, setWorked] = useState(0);
  const [brk, setBrk] = useState(0);
  useEffect(() => {
    if (phase !== 'on' && phase !== 'break') return;
    const id = window.setInterval(() => (phase === 'on' ? setWorked((v) => v + 1) : setBrk((v) => v + 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase]);
  const inAt = phase === 'off' ? null : '09:23';
  const [open, setOpen] = useState<Day | null>(null);
  // Standard table filters: search, then the Filters popover (a draft until Apply); applied filters show as chips.
  const [q, setQ] = useState('');
  const [only, setOnly] = useState<string | null>(null);
  const [whereF, setWhereF] = useState<string | null>(null);
  const [pStatus, setPStatus] = useState<string>();
  const [pWhere, setPWhere] = useState<string>();
  const setStatus = (v: string | null) => { setOnly(v); setPStatus(v ?? undefined); };
  const setWhereFilter = (v: string | null) => { setWhereF(v); setPWhere(v ?? undefined); };
  const [tour, setTour] = useState(false);
  const setToday = (patch: Partial<Day>) => setRows((r) => r.map((x, i) => (i === 0 ? { ...x, ...patch } : x)));
  // Clock-in flow: same steps as the original Attendance screen, in a centred dialog.
  const [clocking, setClocking] = useState(false);
  const [mode, setMode] = useState('office');
  const [selfie, setSelfie] = useState<string>();
  const [camera, setCamera] = useState(false);
  const [reason, setReason] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [confirmOut, setConfirmOut] = useState(false);
  const where = { office: 'Lagos HQ', home: 'Home', client: 'Client site' }[mode]!;
  const missing = [!selfie && 'take a selfie', !reason && 'pick why you’re late'].filter(Boolean) as string[];
  const clockIn = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false); setClocking(false); setPhase('on');
      setToday({ s: ['warning', 'Late 1h 23m'], inAt: '09:23', where });
      toast({ title: 'Clocked in at 09:23', description: `${where} · selfie saved` });
    }, 700);
  };
  const checkOut = () => { setConfirmOut(false); setPhase('done'); setToday({ outAt: '17:05', h: hm(worked) }); toast({ title: 'Clocked out', description: `${hm(worked)} worked today` }); };
  const toggleBreak = () => {
    const starting = phase === 'on';
    setPhase(starting ? 'break' : 'on');
    toast({ kind: 'info', title: starting ? 'Break started' : 'Back on the clock', description: starting ? 'Your timer is paused' : `Break so far: ${hm(brk)}` });
  };
  const todayPill: Record<Phase, [StatusKind, string]> = { off: ['neutral', 'Not clocked in'], on: ['success', 'On the clock'], break: ['warning', 'On a break'], done: ['info', 'Done for today'] };
  // Compact enough for a centred dialog (lg, 640px): where, then selfie beside the late reason.
  const label = 'text-caption font-medium uppercase tracking-wide text-fg-muted';
  const form = (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-2.5">
        <h3 className={label}>Where are you working today?</h3>
        <ChoiceTiles aria-label="Where are you working today" options={modes} value={mode} onChange={setMode} />
        {mode === 'office' ? (
          <div key="office" className="flex animate-fade-in items-center gap-3 rounded-xl bg-surface-panel px-3.5 py-2.5">
            <IconBadge icon={<LocateIcon />} />
            <div className="min-w-0 flex-1">
              <p className="text-base font-medium text-fg">Inside Lagos HQ</p>
              <p className="truncate text-sm text-fg-muted">Oduwobi Street, Ilupeju · accurate to ±35 m · just now</p>
            </div>
            <StatusPill kind="success">Good signal</StatusPill>
          </div>
        ) : (
          <p key={mode} className="animate-fade-in rounded-xl bg-surface-panel px-3.5 py-2.5 text-sm text-fg-muted">
            {mode === 'home' ? 'Working from home doesn’t need a location check. Your manager will see you’re remote.' : 'We’ll record the client site’s location with your selfie.'}
          </p>
        )}
      </section>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="flex flex-col gap-2.5">
          <h3 className={label}>Selfie</h3>
          <SelfieCapture src={selfie} takenAt="Taken at 09:23" onCapture={() => setCamera(true)} onRetake={() => setCamera(true)} />
        </section>
        <section className="flex flex-col gap-2.5">
          <h3 className={label}>You’re late</h3>
          <Select label="Why are you late?" required placeholder="Choose a reason" options={lateReasons} value={reason} onChange={setReason} />
        </section>
      </div>
      <Input label="Note for your manager" hint="Optional" placeholder="Anything Kunle should know" />
    </div>
  );
  const hint = missing.length > 0 ? <span className="text-caption text-fg-muted">To clock in, {missing.join(' and ')}.</span> : undefined;
  const footer = <><Button variant="destructive" onClick={() => setClocking(false)}>Cancel</Button><Button leadingIcon={<ClockIcon />} disabled={missing.length > 0} loading={saving} onClick={clockIn}>Clock in at 09:23</Button></>;
  const sendFix = () => { setRows((r) => r.map((x) => (x.d === open?.d ? { ...x, s: ['info', 'Fix pending'], outAt: '17:15', h: '8h 43m', fix: false } : x))); setOpen(null); toast({ title: 'Fix sent for approval', description: 'Kunle Bello will review it' }); };
  const shown = rows.filter((r) => (!only || r.s[1].startsWith(only)) && (!whereF || r.where === whereF) && (!q || r.d.toLowerCase().includes(q.trim().toLowerCase())));
  const cards: [string, string, StatusKind][] = [['Present', '14', 'success'], ['Late', inAt ? '4' : '3', 'warning'], ['Remote', '4', 'violet'], ['On leave', '1', 'info']];

  return (
    <Screen page={PAGE} crumbs={crumbs}>
      <Page entrance={PAGE}>
        <PageHeader
          title="My attendance"
          description={sub}
          actions={<>
            <Button variant="secondary" leadingIcon={<HelpIcon />} onClick={() => setTour(true)}>How it works</Button>
            <span data-tour="att-checkin" className="inline-flex">
              {phase === 'off' ? <Button leadingIcon={<ClockIcon />} onClick={() => setClocking(true)}>Clock in</Button>
                : phase !== 'done' ? <Button variant="secondary" leadingIcon={<ClockIcon />} disabled={phase === 'break'} onClick={() => setConfirmOut(true)}>Clock out</Button>
                : null}
            </span>
          </>}
        />
        <Card data-tour="att-today">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:gap-8">
            <div className="flex shrink-0 flex-col gap-2">
              <div className="flex items-center gap-2"><span className="text-base font-medium text-fg">Today</span><StatusPill key={phase} kind={todayPill[phase][0]} className="animate-fade-in">{todayPill[phase][1]}</StatusPill></div>
              <LiveTimer controlled seconds={worked} running={phase === 'on'} />
              <p className="text-sm text-fg-muted">
                {phase === 'off' ? 'Your shift started at 08:00. Clock in to start the timer.'
                  : phase === 'done' ? `Clocked in 09:23 · out 17:05 · ${where}`
                  : `Clocked in 09:23 · ${where} · late 1h 23m`}
              </p>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-center justify-between text-caption text-fg-muted">
                <span>{hm(worked)} of 8h 00m</span>
                <Legend items={[{ label: 'Worked', color: 'chart-1' }, { label: 'Break', color: 'amber' }, { label: 'Left', color: 'grey' }]} />
              </div>
              <BreakdownBar legend="none" segments={[
                { label: 'Worked', value: Math.max(worked, 1), color: 'chart-1' },
                { label: 'Break', value: brk, color: 'amber' },
                { label: 'Left', value: Math.max(SHIFT - worked, 0), color: 'grey' },
              ]} />
              <div className="flex justify-between text-2xs tabular-nums text-fg-faint"><span>Shift 08:00</span><span>{brk > 0 ? `Break ${hm(brk)}` : 'No break yet'}</span><span>Ends 17:00</span></div>
            </div>
            {(phase === 'on' || phase === 'break') && (
              <div key={phase} className="flex shrink-0 animate-fade-in">
                <Button variant="secondary" leadingIcon={<CoffeeIcon />} onClick={toggleBreak}>{phase === 'on' ? 'Start break' : 'End break'}</Button>
              </div>
            )}
          </div>
        </Card>
        <div data-tour="att-cards"><Grid cols="4">
          {cards.map(([l, v, k]) => (
            <Card key={l} onClick={() => setStatus(only === l ? null : l)} className={cx('cursor-pointer transition-colors hover:border-line-strong', only === l && 'border-brand')}>
              <div className="flex items-center justify-between"><StatusPill kind={k}>{l}</StatusPill><span className="text-caption text-fg-muted">days</span></div>
              <p className="mt-2 text-xl font-semibold text-fg">{v}</p>
            </Card>
          ))}
        </Grid></div>
        <TableCard toolbar={<div data-tour="att-filters"><TableToolbar
          start={<>
            <SearchInput placeholder="Search days" value={q} onChange={(e) => setQ(e.target.value)} />
            <FilterPopover count={(only ? 1 : 0) + (whereF ? 1 : 0)} onApply={() => { setOnly(pStatus ?? null); setWhereF(pWhere ?? null); }} onClear={() => { setStatus(null); setWhereFilter(null); }}>
              <Select label="Status" value={pStatus} onChange={setPStatus} placeholder="Any status" options={statuses} />
              <Select label="Where" value={pWhere} onChange={setPWhere} placeholder="Anywhere" options={[{ value: 'Lagos HQ', label: 'Lagos HQ' }, { value: 'Home', label: 'Home' }, { value: 'Client site', label: 'Client site' }]} />
            </FilterPopover>
            {only && <FilterChip label="Status" value={only} onClear={() => setStatus(null)} />}
            {whereF && <FilterChip label="Where" value={whereF} onClear={() => setWhereFilter(null)} />}
          </>}
          end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Download</Button>} /></div>}>
          <div data-tour="att-table">
            <Table
              columns={[
                { key: 'd', header: 'Day', primary: true },
                { key: 's', header: 'Status', render: (r: Day) => <span data-tour={r.fix ? 'att-fix' : undefined} className="inline-flex"><StatusPill kind={r.s[0]}>{r.s[1]}</StatusPill></span> },
                { key: 'where', header: 'Where' },
                { key: 'inAt', header: 'In' },
                { key: 'outAt', header: 'Out' },
                { key: 'h', header: 'Worked', align: 'right' },
              ]}
              rows={shown}
              rowKey={(r) => r.d}
              activeKey={open?.d}
              onRowClick={(r) => r.fix && setOpen(r)}
              empty={<EmptyState size="sm" title="No days match" description="Try another search, or clear the filters." action={<Button size="sm" variant="tertiary" onClick={() => { setQ(''); setStatus(null); setWhereFilter(null); }}>Clear filters</Button>} />}
            />
          </div>
        </TableCard>
        <SidePanel
          open={!!open}
          onClose={() => setOpen(null)}
          title={open?.d ?? ''}
          status={<StatusPill kind="danger">Missed clock-out</StatusPill>}
          meta="Shift 08:00 – 17:00 · Lagos HQ"
          footer={<><Button variant="destructive" onClick={() => setOpen(null)}>Cancel</Button><Button onClick={sendFix}>Send for approval</Button></>}
        >
          <PanelSection title="What happened">
            <ActivityTimeline events={[
              { icon: <LogInIcon />, title: 'Clocked in', meta: 'Office · Web · selfie', time: '08:02' },
              { icon: <CoffeeIcon />, tone: 'amber', title: 'Break', meta: '30m · unpaid', time: '12:30' },
              { icon: <WarningIcon />, tone: 'rose', title: 'No clock-out', meta: 'Auto clocked out at 23:59', time: '23:59' },
            ]} />
          </PanelSection>
          <PanelSection title="Fix it">
            <div className="grid grid-cols-2 gap-3"><Input label="Clocked in" defaultValue="08:02" /><Input label="Clocked out" defaultValue="17:15" /></div>
            <TimeChange from={['08:02', '23:59']} to={['08:02', '17:15']} />
            <Textarea label="Reason" required defaultValue="Left in a hurry for a client call and forgot to clock out." />
          </PanelSection>
        </SidePanel>
        {/* One layer at a time: the camera takes over from this dialog and hands back once the photo is in. */}
        <Modal size="lg" open={clocking && !camera} onClose={() => setClocking(false)} title="Clock in" description="Thursday 17 Dec · Shift 08:00 – 17:00 · late by 1h 23m" footer={footer}>
          {form}
          {hint && <p className="mt-4 text-right">{hint}</p>}
        </Modal>
        <SelfieCamera open={camera} demo stamp={`09:23 · ${where}`} onClose={() => setCamera(false)} onUse={(src) => { setSelfie(src); setCamera(false); }} />
        <ConfirmDialog
          open={confirmOut}
          onClose={() => setConfirmOut(false)}
          onConfirm={checkOut}
          title="Clock out early?"
          description={`Your shift ends at 17:00. You’ll have worked ${hm(worked)} today; the rest shows as short hours on your timesheet.`}
          confirmLabel="Clock out"
        />
        <Tour steps={tourSteps} open={tour} onClose={() => setTour(false)} />
      </Page>
    </Screen>
  );
}


export const MyAttendanceStory: Story = { name: 'My attendance', render: () => <ToastProvider><MyAttendance /></ToastProvider> };

// The same screen on a phone (390px). UI Rules › Phones.
export const MyAttendancePhone: Story = { name: 'My attendance · phone', parameters: onPhone, render: () => <ToastProvider><MyAttendance /></ToastProvider> };
