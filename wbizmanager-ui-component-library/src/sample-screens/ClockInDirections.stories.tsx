import { cx } from '../utils/cx';
import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState, type ReactNode } from 'react';
import { Tour, type TourStep } from '../components/Tour/Tour';
import { ToastProvider, useToast } from '../components/Toast/Toast';
import { onPhone } from './shell';
import { Screen } from './shell';
import { Page, Grid, Stack } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Card, CardLink } from '../components/Card/Card';
import { Button } from '../components/Button/Button';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { LiveTimer } from '../components/LiveTimer/LiveTimer';
import { GeofenceMap } from '../components/GeofenceMap/GeofenceMap';
import { SelfieCapture } from '../components/SelfieCapture/SelfieCapture';
import { SelfieCamera } from '../components/SelfieCamera/SelfieCamera';
import { Modal } from '../components/Modal/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Avatar, AvatarLabel } from '../components/Avatar/Avatar';
import { BreakdownBar } from '../components/BreakdownBar/BreakdownBar';
import { Legend } from '../components/Legend/Legend';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { Table } from '../components/Table/Table';
import { Tabs, PageTabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import { Select } from '../components/Select/Select';
import { Input, Textarea } from '../components/Input/Input';
import { SidePanel, PanelSection } from '../components/SidePanel/SidePanel';
import { TimeChange } from '../components/TimeChange/TimeChange';
import { ActivityTimeline } from '../components/Timeline/Timeline';
import { List, ListItem } from '../components/ListItem/ListItem';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { ChoiceTiles } from '../components/ChoiceTiles/ChoiceTiles';
import { Callout } from '../components/Callout/Callout';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import {
  BuildingIcon, CalendarIcon, LogOutIcon, ClockIcon, CoffeeIcon, FingerprintIcon, HomeIcon, LaptopIcon, LogInIcon,
  PlusIcon, RefreshIcon, HelpIcon, BriefcaseIcon, LocateIcon, TickCircleIcon, WarningIcon, UsersIcon, DownloadIcon, TimerIcon,
} from '../icons';

const meta: Meta = { title: 'Sample Screens/Clock-in directions', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

/*
 * Six directions for the My attendance clock-in page, each built only from the library and
 * leaning on one strength of a reference product. Same person and day in all of them: Ada Okafor,
 * Thursday 17 December 2026, shift 08:00–17:00 at Lagos HQ, 09:23 now and not checked in yet.
 */

const PAGE = 'home/my-attendance';
const crumbs = [{ label: 'Home' }, { label: 'My attendance' }];
const sub = 'Thursday, 17 December 2026 · Shift 08:00 – 17:00 · Lagos HQ';
const modes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'site', label: 'Client site', icon: <LaptopIcon /> },
];
const Shell = ({ children, header }: { children: ReactNode; header?: ReactNode }) => (
  <Screen page={PAGE} crumbs={crumbs}>
    <Page>
      {header ?? <PageHeader title="My attendance" description={sub} />}
      {children}
    </Page>
  </Screen>
);

/* ------------------------------------------------------------------------------------------------
 * A · Exception-led table (dense data, inline exception badges, side drawer to fix a day)
 * ---------------------------------------------------------------------------------------------- */

type Row = { day: string; inAt: string; outAt: string; brk: string; hours: string; flags: [StatusKind, string][] };
const week: Row[] = [
  { day: 'Mon 14 Dec', inAt: '07:56', outAt: '17:04', brk: '45m', hours: '8h 23m', flags: [] },
  { day: 'Tue 15 Dec', inAt: '08:41', outAt: '17:10', brk: '1h 00m', hours: '7h 29m', flags: [['warning', 'Late 41m']] },
  { day: 'Wed 16 Dec', inAt: '08:02', outAt: '—', brk: '30m', hours: '—', flags: [['danger', 'Missed check-out']] },
  { day: 'Thu 17 Dec', inAt: '—', outAt: '—', brk: '—', hours: '—', flags: [['warning', 'Not checked in']] },
  { day: 'Fri 18 Dec', inAt: '', outAt: '', brk: '', hours: '', flags: [['neutral', 'Upcoming']] },
];

const ATable = ({ drawer }: { drawer?: boolean }) => (
    <Shell header={<PageHeader title="My attendance" description={sub} actions={<Button leadingIcon={<LogInIcon />}>Check in</Button>} />}>
      <Grid cols="4">
        <Card><p className="text-caption text-fg-muted">This week</p><p className="mt-1 text-xl font-semibold text-fg">23h 52m</p><p className="text-sm text-fg-muted">of 40h planned</p></Card>
        <Card><p className="text-caption text-fg-muted">Overtime</p><p className="mt-1 text-xl font-semibold text-fg">0h 23m</p><p className="text-sm text-fg-muted">Mon only</p></Card>
        <Card><p className="text-caption text-fg-muted">Exceptions</p><p className="mt-1 text-xl font-semibold text-rose-ink">2 to fix</p><p className="text-sm text-fg-muted">1 missed punch · 1 late</p></Card>
        <Card><p className="text-caption text-fg-muted">Timesheet</p><p className="mt-1 text-xl font-semibold text-fg">Due Fri</p><p className="text-sm text-fg-muted">Week 51 · Kunle Bello</p></Card>
      </Grid>
      <TableCard
        tabs={<Tabs value="week" items={[{ id: 'week', label: 'This week' }, { id: 'last', label: 'Last week' }, { id: 'month', label: 'December' }]} />}
        toolbar={<TableToolbar start={<><FilterChip label="Show" value="Exceptions first" onClear={() => {}} /></>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}
      >
        <Table
          columns={[
            { key: 'day', header: 'Day', primary: true },
            { key: 'inAt', header: 'In' },
            { key: 'outAt', header: 'Out' },
            { key: 'brk', header: 'Break' },
            { key: 'hours', header: 'Worked', align: 'right' },
            { key: 'flags', header: 'Exceptions', render: (r: Row) => <div className="flex gap-1.5">{r.flags.length ? r.flags.map(([k, t]) => <StatusPill key={t} kind={k}>{t}</StatusPill>) : <span className="text-fg-faint">None</span>}</div> },
          ]}
          rows={week}
          rowKey={(r) => r.day}
          activeKey="Wed 16 Dec"
        />
      </TableCard>
      <SidePanel
        open={!!drawer}
        onClose={() => {}}
        title="Wed 16 Dec"
        status={<StatusPill kind="danger">Missed check-out</StatusPill>}
        meta="Shift 08:00 – 17:00 · Lagos HQ"
        footer={<><Button variant="destructive">Cancel</Button><Button>Send for approval</Button></>}
      >
        <PanelSection title="What happened">
          <ActivityTimeline events={[
            { icon: <LogInIcon />, title: 'Checked in', meta: 'Office · Web · selfie', time: '08:02' },
            { icon: <CoffeeIcon />, tone: 'amber', title: 'Break', meta: '30m · unpaid', time: '12:30' },
            { icon: <WarningIcon />, tone: 'rose', title: 'No check-out', meta: 'Auto checked out at 23:59', time: '23:59' },
          ]} />
        </PanelSection>
        <PanelSection title="Fix it">
          <div className="grid grid-cols-2 gap-3"><Input label="Checked in" defaultValue="08:02" /><Input label="Checked out" defaultValue="17:15" /></div>
          <TimeChange from={['08:02', '23:59']} to={['08:02', '17:15']} />
          <Textarea label="Reason" required defaultValue="Left in a hurry for a client call and forgot to check out." />
        </PanelSection>
      </SidePanel>
    </Shell>
);
export const A_Exceptions: Story = { name: 'A · Exception-led table', render: () => <ATable /> };
export const A_ExceptionsDrawer: Story = { name: 'A · Exception-led table · fixing a day', render: () => <ATable drawer /> };

/* ------------------------------------------------------------------------------------------------
 * B · One calm widget (SME-friendly: one card, one button, everything else quiet)
 * ---------------------------------------------------------------------------------------------- */

export const B_Widget: Story = {
  name: 'B · One calm widget',
  render: () => (
    <Shell>
      <Grid cols="main-side">
        <Card>
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <Avatar name="Ada Okafor" color="violet" size="xl" />
            <div>
              <p className="text-lg font-semibold text-fg">Good morning, Ada</p>
              <p className="text-base text-fg-muted">Your shift started at 08:00. You’re 1h 23m late.</p>
            </div>
            <p className="text-2xl font-semibold tabular-nums text-fg">09:23</p>
            <ChoiceTiles className="w-full max-w-md" aria-label="Where are you working" options={modes} value="office" />
            <div className="flex w-full max-w-md flex-col gap-2">
              <Select label="Why are you late?" required placeholder="Choose a reason" options={[{ value: 'traffic', label: 'Traffic' }, { value: 'transport', label: 'Public transport' }, { value: 'other', label: 'Something else' }]} />
              <Button fullWidth leadingIcon={<LogInIcon />}>Check in</Button>
              <p className="text-caption text-fg-muted">We’ll take a quick selfie and your location when you check in.</p>
            </div>
          </div>
        </Card>
        <Stack>
          <Card title="This week" caption="23h 52m of 40h">
            <BreakdownBar legend="stacked" segments={[{ label: 'Worked', value: 23.9, color: 'chart-1', display: '23h 52m' }, { label: 'Left', value: 16.1, color: 'grey', display: '16h 08m' }]} />
          </Card>
          <Card title="Needs you" actions={<CardLink>Requests</CardLink>}>
            <List>
              <ListItem leading={<IconBadge icon={<WarningIcon />} tone="rose" />} title="Missed check-out" subtitle="Wed 16 Dec" trailing={<Button size="sm" variant="secondary">Fix</Button>} />
              <ListItem leading={<IconBadge icon={<CalendarIcon />} tone="amber" />} title="Timesheet due Friday" subtitle="Week 51" trailing={<Button size="sm" variant="secondary">Review</Button>} />
            </List>
          </Card>
        </Stack>
      </Grid>
    </Shell>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * C · Minimal SaaS (slim status bar, filter bar, clear status pills)
 * ---------------------------------------------------------------------------------------------- */

const days: { d: string; where: string; s: [StatusKind, string]; inAt: string; outAt: string; h: string }[] = [
  { d: 'Thu 17 Dec', where: 'Lagos HQ', s: ['neutral', 'Not checked in'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Wed 16 Dec', where: 'Lagos HQ', s: ['danger', 'Missed check-out'], inAt: '08:02', outAt: '—', h: '—' },
  { d: 'Tue 15 Dec', where: 'Lagos HQ', s: ['warning', 'Late'], inAt: '08:41', outAt: '17:10', h: '7h 29m' },
  { d: 'Mon 14 Dec', where: 'Home', s: ['violet', 'Remote'], inAt: '07:56', outAt: '17:04', h: '8h 23m' },
  { d: 'Fri 11 Dec', where: '—', s: ['info', 'On leave'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Thu 10 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:58', outAt: '17:02', h: '8h 19m' },
  { d: 'Wed 9 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:51', outAt: '17:00', h: '8h 24m' },
];

export const C_Minimal: Story = {
  name: 'C · Minimal SaaS',
  render: () => (
    <Shell header={<PageHeader title="My attendance" description="December 2026" />}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
        <div className="flex items-center gap-3">
          <StatusPill kind="warning">Late · not checked in</StatusPill>
          <span className="text-base text-fg-secondary">Shift 08:00 – 17:00 · Lagos HQ · 240 m away</span>
        </div>
        <div className="flex items-center gap-2"><Button variant="secondary" leadingIcon={<HomeIcon />}>Working remotely</Button><Button leadingIcon={<LogInIcon />}>Check in</Button></div>
      </div>
      <Grid cols="4">
        {[['Present', '14', 'success'], ['Late', '3', 'warning'], ['Remote', '4', 'violet'], ['On leave', '1', 'info']].map(([l, v, k]) => (
          <Card key={l}><div className="flex items-center justify-between"><StatusPill kind={k as StatusKind}>{l}</StatusPill><span className="text-caption text-fg-muted">days</span></div><p className="mt-2 text-xl font-semibold text-fg">{v}</p></Card>
        ))}
      </Grid>
      <TableCard toolbar={<TableToolbar start={<><SearchInput placeholder="Search days" /><FilterChip label="Status" value="Any" onClear={() => {}} /><FilterChip label="Where" value="Any" onClear={() => {}} /><FilterChip label="Month" value="December" onClear={() => {}} /></>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}>
        <Table
          columns={[
            { key: 'd', header: 'Day', primary: true },
            { key: 's', header: 'Status', render: (r: (typeof days)[number]) => <StatusPill kind={r.s[0]}>{r.s[1]}</StatusPill> },
            { key: 'where', header: 'Where' },
            { key: 'inAt', header: 'In' },
            { key: 'outAt', header: 'Out' },
            { key: 'h', header: 'Worked', align: 'right' },
          ]}
          rows={days}
          rowKey={(r) => r.d}
        />
      </TableCard>
    </Shell>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * D · People-first (your day as a timeline, your team with faces, friendly empties)
 * ---------------------------------------------------------------------------------------------- */

const team: [string, string, 'violet' | 'sky' | 'green' | 'amber' | 'pink' | 'red' | 'blue', [StatusKind, string]][] = [
  ['Kunle Bello', 'Team lead', 'sky', ['success', 'In · 07:54']],
  ['Chioma Eze', 'Designer', 'pink', ['violet', 'Remote · 08:10']],
  ['Tobi Adeyemi', 'Engineer', 'green', ['info', 'On leave · back Mon']],
  ['Bayo Ojo', 'Engineer', 'amber', ['warning', 'Late · 08:36']],
  ['Ngozi Umeh', 'Analyst', 'red', ['neutral', 'Not in yet']],
];

export const D_People: Story = {
  name: 'D · People-first',
  render: () => (
    <Shell>
      <Grid cols="main-side">
        <Stack>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <AvatarLabel name="Ada Okafor" meta="Product · Lagos HQ" color="violet" size="lg" />
              <div className="flex items-center gap-2"><StatusPill kind="warning">Late by 1h 23m</StatusPill><Button leadingIcon={<LogInIcon />}>Check in</Button></div>
            </div>
            <div className="mt-5 flex flex-col gap-2">
              <div className="flex justify-between text-caption text-fg-faint">{['08:00', '10:00', '12:00', '14:00', '17:00'].map((t) => <span key={t}>{t}</span>)}</div>
              <div className="relative" style={{ height: 28 }}>
                <div className="absolute inset-x-0 rounded-lg bg-surface-panel" style={{ top: 8, height: 12 }} />
                <div className="absolute rounded-lg bg-sky-fill" style={{ top: 8, height: 12, left: '50%', width: '11%' }} title="Lunch 12:30 – 13:30" />
                <div className="absolute rounded-l-lg bg-amber-fill" style={{ top: 8, height: 12, left: 0, width: '15.4%' }} />
                <div className="absolute flex -translate-x-1/2 items-center justify-center rounded-full border-2 border-surface bg-brand shadow-sm" style={{ top: 2, width: 24, height: 24, left: '15.4%' }} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-amber-fill" />Late 1h 23m</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-sky-fill" />Lunch 12:30 – 13:30</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-brand" />Now 09:23</span>
              </div>
            </div>
          </Card>
          <Card title="Your week">
            <div className="grid grid-cols-5 gap-3">
              {[['Mon', '8h 23m', 'green'], ['Tue', '7h 29m', 'amber'], ['Wed', 'Fix', 'rose'], ['Thu', 'Today', 'brand'], ['Fri', '—', 'grey']].map(([d, v, t]) => (
                <div key={d} className="flex flex-col items-center gap-1.5 rounded-xl border border-line-subtle py-3">
                  <IconBadge icon={t === 'rose' ? <WarningIcon /> : t === 'brand' ? <ClockIcon /> : <TickCircleIcon />} tone={t as 'green'} />
                  <span className="text-sm font-medium text-fg">{d}</span><span className="text-caption text-fg-muted">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        </Stack>
        <Stack>
          <Card title="Your team today" caption="Product · 6 people" actions={<CardLink>Who’s out</CardLink>}>
            <List>
              {team.map(([n, r, c, s]) => <ListItem key={n} leading={<Avatar name={n} color={c} size="sm" />} title={n} subtitle={r} trailing={<StatusPill kind={s[0]}>{s[1]}</StatusPill>} />)}
            </List>
          </Card>
          <Card title="Celebrations">
            <EmptyState size="sm" icon={<UsersIcon />} title="No birthdays this week" description="We’ll let you know when there’s cake." />
          </Card>
        </Stack>
      </Grid>
    </Shell>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * E · Timer-first (one bar to start, a weekly grid, fast manual entry)
 * ---------------------------------------------------------------------------------------------- */

type GRow = { p: string; sub?: string; v: string[]; total?: boolean };
const grid: GRow[] = [
  { p: 'Client work', sub: 'Wragby Website', v: ['3h 10m', '4h 00m', '2h 45m', '', ''] },
  { p: 'Internal', sub: 'Support, admin', v: ['2h 30m', '1h 50m', '3h 00m', '', ''] },
  { p: 'Meetings', v: ['2h 43m', '1h 39m', '1h 47m', '', ''] },
  { p: 'Total', v: ['8h 23m', '7h 29m', '7h 32m', '', ''], total: true },
];

export const E_Timer: Story = {
  name: 'E · Timer-first',
  render: () => (
    <Shell>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-3">
        <Input className="min-w-64 flex-1" aria-label="What are you working on" placeholder="What are you working on?" />
        <Select aria-label="Where" className="w-40" value="office" options={[{ value: 'office', label: 'Lagos HQ' }, { value: 'home', label: 'Home' }, { value: 'site', label: 'Client site' }]} />
        <Select aria-label="Project" className="w-44" placeholder="Project" options={[{ value: 'a', label: 'Wragby Website' }]} />
        <LiveTimer controlled seconds={0} />
        <Button leadingIcon={<TimerIcon />}>Start · check in</Button>
        <Button variant="secondary" leadingIcon={<PlusIcon />}>Add time</Button>
      </div>
      <TableCard tabs={<Tabs value="week" items={[{ id: 'week', label: 'This week' }, { id: 'list', label: 'Entries' }]} />}>
        <Table
          columns={[
            { key: 'p', header: 'Week 51 · 14 – 18 Dec', primary: true, render: (r: GRow) => <span className={r.total ? 'font-semibold' : ''}>{r.p}{r.sub && <span className="ml-2 text-sm font-normal text-fg-muted">{r.sub}</span>}</span> },
            ...['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18'].map((d, i) => ({ key: d, header: d, align: 'right' as const, render: (r: GRow) => (
              r.total && i === 2 ? <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums"><StatusPill kind="danger">Missed out</StatusPill>{r.v[i]}</span>
                : r.v[i] ? <span className={r.total ? 'font-semibold tabular-nums' : 'tabular-nums'}>{r.v[i]}</span>
                : i === 3 && !r.total ? <button type="button" className="rounded-md border border-dashed border-line-strong px-2 py-0.5 text-sm text-fg-muted hover:border-brand hover:text-brand">+ Add</button>
                : <span className="text-fg-faint">0h</span>
            ) })),
          ]}
          rows={grid}
          rowKey={(r) => r.p}
        />
      </TableCard>
      <Grid cols="2">
        <Card title="Recent entries" actions={<CardLink>All entries</CardLink>}>
          <List>
            <ListItem title="Homepage redesign" subtitle="Wragby Website · Wed 16 Dec" trailing={<span className="text-base tabular-nums text-fg">2h 45m</span>} />
            <ListItem title="Sprint planning" subtitle="Meetings · Wed 16 Dec" trailing={<span className="text-base tabular-nums text-fg">1h 47m</span>} />
            <ListItem title="Support tickets" subtitle="Internal · Tue 15 Dec" trailing={<span className="text-base tabular-nums text-fg">1h 50m</span>} />
          </List>
        </Card>
        <Card title="Shortcuts">
          <DescriptionList items={[{ label: 'Start / stop', value: 'S' }, { label: 'Add time', value: 'N' }, { label: 'Next week', value: '→' }, { label: 'Repeat yesterday', value: 'R' }]} />
        </Card>
      </Grid>
    </Shell>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * F · Rules and depth (check-in rules visible, shift grid, biometric sync log)
 * ---------------------------------------------------------------------------------------------- */

const rule = (ok: boolean | 'warn', title: string, detail: string) => (
  <ListItem
    leading={<IconBadge icon={ok === true ? <TickCircleIcon /> : <WarningIcon />} tone={ok === true ? 'green' : ok === 'warn' ? 'amber' : 'rose'} />}
    title={title}
    subtitle={detail}
    trailing={<StatusPill kind={ok === true ? 'success' : ok === 'warn' ? 'warning' : 'danger'}>{ok === true ? 'Passed' : ok === 'warn' ? 'Needs reason' : 'Blocked'}</StatusPill>}
  />
);

export const F_Rules: Story = {
  name: 'F · Rules and depth',
  render: () => (
    <Shell header={<PageHeader title="My attendance" description={sub} />}>
      <PageTabs value="today" items={[{ id: 'today', label: 'Check in' }, { id: 'shifts', label: 'Shifts' }, { id: 'devices', label: 'Devices' }, { id: 'requests', label: 'Requests' }]} />
      <Grid cols="main-side">
        <Stack>
          <Card title="Check-in rules" caption="Lagos HQ policy · checked live">
            <List>
              {rule(false, 'Inside the geofence', 'You’re 240 m from Lagos HQ; the limit is 150 m')}
              {rule(true, 'Selfie', 'Taken 09:22')}
              {rule('warn', 'On time', 'Shift started 08:00 · grace period 10 minutes')}
              {rule(true, 'Approved device', 'Chrome on MacBook · registered 3 Nov')}
            </List>
            <div className="mt-3 flex flex-col gap-2">
              <Callout kind="danger" title="Check-in is blocked by the geofence" action={<Button size="sm" variant="secondary">Request override</Button>}>Move closer and refresh, or ask Kunle Bello to approve this one.</Callout>
              <div className="flex gap-2"><Button variant="secondary" leadingIcon={<RefreshIcon />}>Refresh location</Button><Button disabled leadingIcon={<LogInIcon />}>Check in</Button></div>
            </div>
          </Card>
          <Card title="Your shifts" caption="Week 51 · Rotating A">
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                <div key={d} className="flex flex-col gap-1">
                  <span className="text-caption text-fg-muted">{d} {14 + i}</span>
                  <span className={i < 5 ? (i === 3 ? 'rounded-lg border border-brand bg-brand-subtle px-1 py-2 text-sm font-medium text-brand' : 'rounded-lg bg-sky-bg px-1 py-2 text-sm text-sky-ink') : 'rounded-lg bg-surface-panel px-1 py-2 text-sm text-fg-faint'}>{i < 5 ? '08–17' : 'Off'}</span>
                </div>
              ))}
            </div>
          </Card>
        </Stack>
        <Stack>
          <Card title="Location" padding="none"><GeofenceMap site="Lagos HQ" status="outside" distance="240 m" person={{ name: 'Ada', time: '09:23' }} /></Card>
          <Card title="Biometric sync" caption="Lobby reader ZK-02" actions={<StatusPill kind="success">Synced 09:15</StatusPill>}>
            <ActivityTimeline events={[
              { icon: <FingerprintIcon />, tone: 'grey', title: 'No punch today', meta: 'Last sync 09:15', time: '—' },
              { icon: <FingerprintIcon />, title: 'Punch in', meta: 'Wed 16 Dec · matched to web check-in', time: '08:01' },
              { icon: <FingerprintIcon />, title: 'Punch in', meta: 'Tue 15 Dec', time: '08:40' },
            ]} />
          </Card>
        </Stack>
      </Grid>
    </Shell>
  ),
};

/* ------------------------------------------------------------------------------------------------
 * G · A + C combined: Deel-style slim status bar, pills and filter bar over a Rippling-style
 * exception-led table with a side drawer to fix a day.
 * ---------------------------------------------------------------------------------------------- */

type GDay = { d: string; s: [StatusKind, string]; where: string; inAt: string; outAt: string; brk: string; h: string; ex?: [StatusKind, string] };
const gDays = (checkedIn: boolean): GDay[] => [
  checkedIn
    ? { d: 'Thu 17 Dec', s: ['success', 'On the clock'], where: 'Lagos HQ', inAt: '09:24', outAt: '—', brk: '—', h: '2h 11m', ex: ['warning', 'Late 1h 24m'] }
    : { d: 'Thu 17 Dec', s: ['neutral', 'Not checked in'], where: 'Lagos HQ', inAt: '—', outAt: '—', brk: '—', h: '—' },
  { d: 'Wed 16 Dec', s: ['success', 'Present'], where: 'Lagos HQ', inAt: '08:02', outAt: '—', brk: '30m', h: '—', ex: ['danger', 'Missed check-out'] },
  { d: 'Tue 15 Dec', s: ['success', 'Present'], where: 'Lagos HQ', inAt: '08:41', outAt: '17:10', brk: '1h 00m', h: '7h 29m', ex: ['warning', 'Late 41m'] },
  { d: 'Mon 14 Dec', s: ['violet', 'Remote'], where: 'Home', inAt: '07:56', outAt: '17:04', brk: '45m', h: '8h 23m' },
  { d: 'Fri 11 Dec', s: ['info', 'On leave'], where: '—', inAt: '—', outAt: '—', brk: '—', h: '—' },
  { d: 'Thu 10 Dec', s: ['success', 'Present'], where: 'Lagos HQ', inAt: '07:58', outAt: '17:02', brk: '1h 00m', h: '8h 04m' },
  { d: 'Wed 9 Dec', s: ['success', 'Present'], where: 'Lagos HQ', inAt: '07:51', outAt: '17:00', brk: '45m', h: '8h 24m' },
];

const StatusBar = ({ checkedIn }: { checkedIn: boolean }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
    {checkedIn ? (
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill kind="success">On the clock</StatusPill>
        <LiveTimer controlled seconds={7860} running />
        <span className="text-base text-fg-secondary">In 09:24 · Lagos HQ · late 1h 24m</span>
      </div>
    ) : (
      <div className="flex flex-wrap items-center gap-3">
        <StatusPill kind="warning">Late · not checked in</StatusPill>
        <span className="text-base text-fg-secondary">Shift 08:00 – 17:00 · Lagos HQ</span>
        <StatusPill kind="danger">240 m outside geofence</StatusPill>
      </div>
    )}
    <div className="flex items-center gap-2">
      {checkedIn
        ? <><Button variant="secondary" leadingIcon={<CoffeeIcon />}>Start break</Button><Button leadingIcon={<LogOutIcon />}>Check out</Button></>
        : <><Button variant="secondary" leadingIcon={<HomeIcon />}>Working remotely</Button><Button leadingIcon={<LogInIcon />}>Check in</Button></>}
    </div>
  </div>
);

const Combined = ({ drawer, checkedIn = false }: { drawer?: boolean; checkedIn?: boolean }) => (
  <Shell header={<PageHeader title="My attendance" description="Thursday, 17 December 2026 · Week 51" />}>
    <StatusBar checkedIn={checkedIn} />
    <TableCard
      summary={<SummaryStrip segments={[
        { label: 'Worked this week', value: checkedIn ? '26h 03m' : '23h 52m', context: 'of 40h planned' },
        { label: 'Overtime', value: '0h 23m', context: 'Mon 14 Dec' },
        { label: 'Exceptions', value: checkedIn ? '3 to fix' : '2 to fix', context: '1 missed check-out · late arrivals', tone: 'rose' },
        { label: 'Timesheet', value: 'Due Fri 18 Dec', context: 'Approver Kunle Bello' },
      ]} />}
      tabs={<Tabs value="week" items={[{ id: 'week', label: 'This week' }, { id: 'last', label: 'Last week' }, { id: 'month', label: 'December' }, { id: 'ex', label: 'Exceptions' }]} />}
      toolbar={<TableToolbar
        start={<><SearchInput placeholder="Search days" /><FilterChip label="Status" value="Any" onClear={() => {}} /><FilterChip label="Where" value="Any" onClear={() => {}} /></>}
        end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>}
      />}
    >
      <Table
        columns={[
          { key: 'd', header: 'Day', primary: true },
          { key: 's', header: 'Status', render: (r: GDay) => <StatusPill kind={r.s[0]}>{r.s[1]}</StatusPill> },
          { key: 'where', header: 'Where' },
          { key: 'inAt', header: 'In' },
          { key: 'outAt', header: 'Out' },
          { key: 'brk', header: 'Break' },
          { key: 'h', header: 'Worked', align: 'right' },
          { key: 'ex', header: 'Exceptions', render: (r: GDay) => (r.ex ? <StatusPill kind={r.ex[0]}>{r.ex[1]}</StatusPill> : <span className="text-fg-faint">—</span>) },
        ]}
        rows={gDays(checkedIn)}
        rowKey={(r) => r.d}
        activeKey={drawer ? 'Wed 16 Dec' : undefined}
        rowActions={(r) => (r.ex?.[0] === 'danger' ? <Button size="sm" variant="secondary">Fix</Button> : r.ex ? <Button size="sm" variant="tertiary">Explain</Button> : null)}
      />
    </TableCard>
    <SidePanel
      open={!!drawer}
      onClose={() => {}}
      title="Wed 16 Dec"
      status={<StatusPill kind="danger">Missed check-out</StatusPill>}
      meta="Shift 08:00 – 17:00 · Lagos HQ"
      footer={<><Button variant="destructive">Cancel</Button><Button>Send for approval</Button></>}
    >
      <PanelSection title="What happened">
        <ActivityTimeline events={[
          { icon: <LogInIcon />, title: 'Checked in', meta: 'Office · Web · selfie', time: '08:02' },
          { icon: <CoffeeIcon />, tone: 'amber', title: 'Break', meta: '30m · unpaid', time: '12:30' },
          { icon: <WarningIcon />, tone: 'rose', title: 'No check-out', meta: 'Auto checked out at 23:59', time: '23:59' },
        ]} />
      </PanelSection>
      <PanelSection title="Fix it">
        <div className="grid grid-cols-2 gap-3"><Input label="Checked in" defaultValue="08:02" /><Input label="Checked out" defaultValue="17:15" /></div>
        <TimeChange from={['08:02', '23:59']} to={['08:02', '17:15']} />
        <Textarea label="Reason" required defaultValue="Left in a hurry for a client call and forgot to check out." />
      </PanelSection>
    </SidePanel>
  </Shell>
);

export const G_Combined: Story = { name: 'G · Exceptions + minimal (A + C)', render: () => <Combined /> };
export const G_CombinedDrawer: Story = { name: 'G · fixing a day', render: () => <Combined drawer /> };
export const G_CombinedIn: Story = { name: 'G · checked in', render: () => <Combined checkedIn /> };

/* ------------------------------------------------------------------------------------------------
 * H · A + C combined: A's header and check-in, C's summary cards and table, A's drawer to fix a
 * day, and the guided tour from the current Attendance screen. Interactive.
 * ---------------------------------------------------------------------------------------------- */

type HDay = { d: string; where: string; s: [StatusKind, string]; inAt: string; outAt: string; h: string; fix?: boolean };
const hDays: HDay[] = [
  { d: 'Thu 17 Dec', where: 'Lagos HQ', s: ['neutral', 'Not clocked in'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Wed 16 Dec', where: 'Lagos HQ', s: ['danger', 'Missed clock-out'], inAt: '08:02', outAt: '—', h: '—', fix: true },
  { d: 'Tue 15 Dec', where: 'Lagos HQ', s: ['warning', 'Late 41m'], inAt: '08:41', outAt: '17:10', h: '7h 29m' },
  { d: 'Mon 14 Dec', where: 'Home', s: ['violet', 'Remote'], inAt: '07:56', outAt: '17:04', h: '8h 23m' },
  { d: 'Fri 11 Dec', where: '—', s: ['info', 'On leave'], inAt: '—', outAt: '—', h: '—' },
  { d: 'Thu 10 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:58', outAt: '17:02', h: '8h 19m' },
  { d: 'Wed 9 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:51', outAt: '17:00', h: '8h 24m' },
  { d: 'Tue 8 Dec', where: 'Lagos HQ', s: ['success', 'Present'], inAt: '07:55', outAt: '17:06', h: '8h 26m' },
];
const hModes = [
  { value: 'office', label: 'Office', icon: <BuildingIcon /> },
  { value: 'home', label: 'Home', icon: <HomeIcon /> },
  { value: 'client', label: 'Client site', icon: <BriefcaseIcon /> },
];
const hReasons = ['Traffic', 'Public transport delay', 'Personal emergency', 'Medical appointment', 'Family responsibility', 'Weather', 'Vehicle issue', 'Other'].map((l) => ({ value: l, label: l }));
const hStatuses = ['Present', 'Late', 'Remote', 'On leave', 'Missed clock-out', 'Not clocked in'].map((l) => ({ value: l, label: l }));
const hTour: TourStep[] = [
  { target: 'h-checkin', title: 'Clock in', body: 'Clock in here when you start work. Pick where you’re working, take a quick selfie and, if you’re late, say why. Once you’re in, this button turns into Clock out.' },
  { target: 'h-today', title: 'Your hours today', body: 'The timer runs while you’re on the clock and pauses on a break. The bar shows how much of your 8 hours you’ve done.' },
  { target: 'h-cards', title: 'Your month at a glance', body: 'How many days you were present, late, remote or on leave in December. Tap a card to show only those days.' },
  { target: 'h-filters', title: 'Find a day', body: 'Search for a day, or use Filters to show only a status or where you worked. Export downloads what you see.' },
  { target: 'h-table', title: 'Every day, one line', body: 'Each day shows its status, where you worked, when you clocked in and out, and the hours you worked.' },
  { selector: '[data-tour="h-fix"]', title: 'Fix a missed day', body: 'Days with a problem are marked in red. Click the row to see what happened and send a fix for approval.' },
];

type Phase = 'off' | 'on' | 'break' | 'done';
const SHIFT = 8 * 3600;
const hm = (sec: number) => `${Math.floor(sec / 3600)}h ${String(Math.floor((sec % 3600) / 60)).padStart(2, '0')}m`;

function CombinedH({ midShift = false }: { midShift?: boolean }) {
  const toast = useToast();
  const [rows, setRows] = useState(() => (midShift ? hDays.map((x, i) => (i === 0 ? { ...x, s: ['warning', 'Late 1h 23m'] as [StatusKind, string], inAt: '09:23' } : x)) : hDays));
  // Today's clock: worked and break seconds tick in the parent so the timer and the bar agree.
  const [phase, setPhase] = useState<Phase>(midShift ? 'on' : 'off');
  const [worked, setWorked] = useState(midShift ? 3 * 3600 + 41 * 60 + 12 : 0);
  const [brk, setBrk] = useState(midShift ? 30 * 60 : 0);
  useEffect(() => {
    if (phase !== 'on' && phase !== 'break') return;
    const id = window.setInterval(() => (phase === 'on' ? setWorked((v) => v + 1) : setBrk((v) => v + 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase]);
  const inAt = phase === 'off' ? null : '09:23';
  const [open, setOpen] = useState<HDay | null>(null);
  // Standard table filters: search, then the Filters popover (a draft until Apply); applied filters show as chips.
  const [q, setQ] = useState('');
  const [only, setOnly] = useState<string | null>(null);
  const [whereF, setWhereF] = useState<string | null>(null);
  const [pStatus, setPStatus] = useState<string>();
  const [pWhere, setPWhere] = useState<string>();
  const setStatus = (v: string | null) => { setOnly(v); setPStatus(v ?? undefined); };
  const setWhereFilter = (v: string | null) => { setWhereF(v); setPWhere(v ?? undefined); };
  const [tour, setTour] = useState(false);
  const setToday = (patch: Partial<HDay>) => setRows((r) => r.map((x, i) => (i === 0 ? { ...x, ...patch } : x)));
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
        <ChoiceTiles aria-label="Where are you working today" options={hModes} value={mode} onChange={setMode} />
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
          <Select label="Why are you late?" required placeholder="Choose a reason" options={hReasons} value={reason} onChange={setReason} />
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
      <Page>
        <PageHeader
          title="My attendance"
          description={sub}
          actions={<>
            <Button variant="secondary" leadingIcon={<HelpIcon />} onClick={() => setTour(true)}>How it works</Button>
            <span data-tour="h-checkin" className="inline-flex">
              {phase === 'off' ? <Button leadingIcon={<ClockIcon />} onClick={() => setClocking(true)}>Clock in</Button>
                : phase !== 'done' ? <Button variant="secondary" leadingIcon={<ClockIcon />} disabled={phase === 'break'} onClick={() => setConfirmOut(true)}>Clock out</Button>
                : null}
            </span>
          </>}
        />
        <Card data-tour="h-today">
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
        <div data-tour="h-cards"><Grid cols="4">
          {cards.map(([l, v, k]) => (
            <Card key={l} onClick={() => setStatus(only === l ? null : l)} className={cx('cursor-pointer transition-colors hover:border-line-strong', only === l && 'border-brand')}>
              <div className="flex items-center justify-between"><StatusPill kind={k}>{l}</StatusPill><span className="text-caption text-fg-muted">days</span></div>
              <p className="mt-2 text-xl font-semibold text-fg">{v}</p>
            </Card>
          ))}
        </Grid></div>
        <TableCard toolbar={<div data-tour="h-filters"><TableToolbar
          start={<>
            <SearchInput placeholder="Search days" value={q} onChange={(e) => setQ(e.target.value)} />
            <FilterPopover count={(only ? 1 : 0) + (whereF ? 1 : 0)} onApply={() => { setOnly(pStatus ?? null); setWhereF(pWhere ?? null); }} onClear={() => { setStatus(null); setWhereFilter(null); }}>
              <Select label="Status" value={pStatus} onChange={setPStatus} placeholder="Any status" options={hStatuses} />
              <Select label="Where" value={pWhere} onChange={setPWhere} placeholder="Anywhere" options={[{ value: 'Lagos HQ', label: 'Lagos HQ' }, { value: 'Home', label: 'Home' }, { value: 'Client site', label: 'Client site' }]} />
            </FilterPopover>
            {only && <FilterChip label="Status" value={only} onClear={() => setStatus(null)} />}
            {whereF && <FilterChip label="Where" value={whereF} onClear={() => setWhereFilter(null)} />}
          </>}
          end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} /></div>}>
          <div data-tour="h-table">
            <Table
              columns={[
                { key: 'd', header: 'Day', primary: true },
                { key: 's', header: 'Status', render: (r: HDay) => <span data-tour={r.fix ? 'h-fix' : undefined} className="inline-flex"><StatusPill kind={r.s[0]}>{r.s[1]}</StatusPill></span> },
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
        <Tour steps={hTour} open={tour} onClose={() => setTour(false)} />
      </Page>
    </Screen>
  );
}

export const H_Combined: Story = { name: 'H · A + C combined', render: () => <ToastProvider><CombinedH /></ToastProvider> };
export const H_CombinedMid: Story = { name: 'H · A + C combined · mid-shift', render: () => <ToastProvider><CombinedH midShift /></ToastProvider> };
export const H_CombinedPhone: Story = { name: 'H · A + C combined · phone', parameters: onPhone, render: () => <ToastProvider><CombinedH /></ToastProvider> };
export const H_CombinedMidPhone: Story = { name: 'H · A + C combined · mid-shift · phone', parameters: onPhone, render: () => <ToastProvider><CombinedH midShift /></ToastProvider> };
