import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page, Grid, Stack } from '../components/Grid/Grid';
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
import { ActivityTimeline } from '../components/Timeline/Timeline';
import { List, ListItem } from '../components/ListItem/ListItem';
import { Select } from '../components/Select/Select';
import { TableCard, TableToolbar } from '../components/TableCard/TableCard';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { Callout } from '../components/Callout/Callout';
import { SummaryStrip } from '../components/SummaryStrip/SummaryStrip';
import { Heading } from '../components/Typography/Typography';
import { Meter } from '../components/Meter/Meter';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import type { Tone } from '../utils/tones';
import { ActivityIcon, ClockIcon, DownloadIcon, EditIcon, EyeIcon, MailIcon, PhoneIcon, PlaneIcon, TickCircleIcon, UserCheckIcon, UsersIcon, WarningIcon, CalendarIcon, AwardIcon, ChevronLeftIcon, ChevronRightIcon, TrashIcon, BoxIcon, BriefcaseIcon, CalculatorIcon, TrendUpIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/HR', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

const week: Day[] = (['present', 'present', 'late', 'present', 'leave', 'off', 'off'] as const).map((status, i) => ({ label: 'MTWTFSS'[i], status }));
const month: Day[] = Array.from({ length: 23 }, (_, i) => ({ label: String(i + 1), status: ([5, 6, 12, 13, 19, 20].includes(i) ? 'off' : i === 8 ? 'late' : i === 15 ? 'absent' : i === 16 || i === 17 ? 'leave' : i > 21 ? 'upcoming' : 'present') as Day['status'] }));

function EmployeeProfile() {
  const [tab, setTab] = useState('overview');
  return (
    <Screen page="human-resources/employee-records" crumbs={[{ label: 'HR' }, { label: 'Employees', href: '#' }, { label: 'Tobi Adeyemi' }]}>
      <Page entrance="human-resources/employee-records">
        <DetailHeader
          back={{ label: 'Employees' }}
          leading={<Avatar name="Tobi Adeyemi" size="xl" color="sky" />}
          title="Tobi Adeyemi"
          status={<StatusPill kind="success">Active</StatusPill>}
          meta={['EMP-0142', 'Senior Product Designer', 'Engineering', 'Joined 3 Feb 2021']}
          actions={<><Button variant="secondary" leadingIcon={<MailIcon />}>Message</Button><Button variant="secondary" leadingIcon={<EditIcon />}>Edit</Button><ActionMenu label="More actions" items={[{ label: 'Download payslips', icon: <DownloadIcon /> }, { label: 'Terminate', icon: <TrashIcon />, tone: 'danger' }]} /></>}
        />
        <PageTabs value={tab} onChange={setTab} items={['Overview', 'Job & pay', 'Leave', 'Attendance', 'Documents', 'Performance'].map((l) => ({ id: l.toLowerCase(), label: l }))} />
        <Grid cols="main-side">
          <Card title="Details" actions={<CardLink>Edit</CardLink>}>
            <DescriptionList
              columns={2}
              items={[
                { label: 'Email', value: 'tobi.adeyemi@wragby.com' },
                { label: 'Phone', value: '+234 803 555 0142' },
                { label: 'Date of birth', value: '14 May 1992' },
                { label: 'Address', value: 'Yaba, Lagos' },
                { label: 'Manager', value: <AvatarLabel name="Ada Okafor" size="xs" /> },
                { label: 'Department', value: 'Engineering' },
                { label: 'Employment', value: 'Full time' },
                { label: 'Location', value: 'Lagos HQ' },
              ]}
            />
          </Card>
          <Card title="Leave balance" caption="2024" actions={<CardLink>Request leave</CardLink>}>
            <div className="flex flex-col gap-3">
              <ProgressBar label="Annual" meta="12 of 20 days left" value={8} max={20} tone="sky" />
              <ProgressBar label="Sick" meta="8 of 10 days left" value={2} max={10} tone="rose" />
              <ProgressBar label="Compassionate" meta="5 of 5 days left" value={0} max={5} tone="violet" />
            </div>
          </Card>
        </Grid>
        <Grid cols="main-side">
          <Card title="Attendance" caption="October · 18 of 19 working days" actions={<CardLink>View timesheet</CardLink>}>
            <DayStrip days={month} />
            <div className="mt-3 grid grid-cols-3 divide-x divide-line-subtle rounded-lg bg-surface-page py-2 text-center">
              {[['Avg. clock-in', '08:52'], ['Hours this month', '142h'], ['Late arrivals', '1']].map(([l, v]) => <div key={l}><p className="text-caption text-fg-muted">{l}</p><p className="text-md font-semibold text-fg">{v}</p></div>)}
            </div>
          </Card>
          <Card title="Documents" actions={<CardLink>Upload</CardLink>}>
            <div className="flex flex-col gap-2">
              <DocumentTile name="Employment contract.pdf" meta="PDF · 240 KB · 3 Feb 2021" />
              <DocumentTile name="October payslip.pdf" meta="PDF · 88 KB · 28 Oct" />
              <DocumentTile name="NIN slip.jpg" meta="JPG · 1.2 MB · 3 Feb 2021" />
            </div>
          </Card>
        </Grid>
      </Page>
    </Screen>
  );
}

interface Row { name: string; dept: string; in: string; out: string; hours: string; status: [StatusKind, string]; tag?: [Tone, string] }
const today: Row[] = [
  { name: 'Tobi Adeyemi', dept: 'Engineering', in: '08:47', out: '—', hours: '6h 12m', status: ['success', 'Present'] },
  { name: 'Chioma Eze', dept: 'Finance', in: '09:24', out: '—', hours: '5h 35m', status: ['warning', 'Late'], tag: ['amber', 'Late 24m'] },
  { name: 'Kunle Bello', dept: 'HR', in: '08:30', out: '—', hours: '6h 29m', status: ['success', 'Present'] },
  { name: 'Halima Musa', dept: 'Sales', in: '—', out: '—', hours: '—', status: ['violet', 'On leave'], tag: ['sky', 'Annual leave'] },
  { name: 'Emeka Obi', dept: 'Operations', in: '—', out: '—', hours: '—', status: ['danger', 'Absent'] },
  { name: 'Grace Nwosu', dept: 'Engineering', in: '08:58', out: '—', hours: '6h 01m', status: ['success', 'Present'] },
];

function Attendance() {
  const [tab, setTab] = useState('today');
  const cols: Column<Row>[] = [
    { key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.dept} /> },
    { key: 'in', header: 'Clock in', mobileBare: true, mobileRender: (r) => (r.in && r.in !== '—' ? <span className="tabular-nums">{r.in} – {r.out && r.out !== '—' ? r.out : 'now'}</span> : null) },
    { key: 'out', header: 'Clock out', mobile: 'hide' },
    { key: 'hours', header: 'Hours', align: 'right', mobileBare: true, mobileRender: (r) => (r.hours && r.hours !== '—' ? <span className="font-medium tabular-nums text-fg">{r.hours}</span> : null) },
    { key: 'note', header: 'Note', mobileBare: true, render: (r) => (r.tag ? <Tag tone={r.tag[0]}>{r.tag[1]}</Tag> : null) },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
  ];
  return (
    <Screen page="human-resources/attendance-management" crumbs={[{ label: 'HR' }, { label: 'Attendance' }]}>
      <Page entrance="human-resources/attendance-management">
        <PageHeader title="Attendance" description="Thursday, 24 October 2024" actions={<><Button variant="secondary" leadingIcon={<CalendarIcon />}>24 Oct 2024</Button></>} />
        <Grid cols="4">
          <StatCard icon={<UserCheckIcon />} tone="green" label="Present today" value="212" context="of 248 employees" />
          <StatCard icon={<ClockIcon />} tone="amber" label="Late arrivals" value="14" trend={{ value: '3', direction: 'down', label: 'vs yesterday' }} />
          <StatCard icon={<PlaneIcon />} tone="sky" label="On leave" value="9" context="3 return tomorrow" />
          <StatCard icon={<WarningIcon />} tone="rose" label="Absent" value="13" trend={{ value: '2', direction: 'up', good: 'down', label: 'vs yesterday' }} />
        </Grid>
        <Grid cols="2-1">
          <Card title="This week" caption="Employees present per day" actions={<Legend items={[{ label: 'On time', color: 'chart-1' }, { label: 'Late', color: 'amber' }]} />}>
            <BarChart height="sm" categories={['Mon', 'Tue', 'Wed', 'Thu', 'Fri']} highlight={3} series={[{ name: 'On time', color: 'chart-1', values: [221, 218, 204, 198, 0] }, { name: 'Late', color: 'amber', values: [9, 12, 17, 14, 0] }]} />
          </Card>
          <Card title="Who's out" caption="Today" actions={<CardLink>Leave calendar</CardLink>}>
            <List>
              <ListItem leading={<Avatar name="Halima Musa" size="sm" />} title="Halima Musa" subtitle="Annual leave · back 28 Oct" />
              <ListItem leading={<Avatar name="Femi Ade" size="sm" />} title="Femi Ade" subtitle="Sick leave · back 25 Oct" />
              <ListItem leading={<Avatar name="Ngozi Okeke" size="sm" />} title="Ngozi Okeke" subtitle="Maternity · back 6 Jan" />
            </List>
          </Card>
        </Grid>
        <TableCard
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'today', label: 'Today' }, { id: 'late', label: 'Late' }, { id: 'absent', label: 'Absent' }, { id: 'leave', label: 'On leave' }]} />}
          toolbar={<TableToolbar start={<><SearchInput placeholder="Search employees" /><FilterChip label="Department" /><FilterChip label="Location" value="Lagos HQ" /></>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}
          footer={<Pagination page={1} pageSize={6} total={248} noun="employees" />}
        >
          <Table columns={cols} rows={today} rowKey={(r) => r.name} selectable rowActions={() => <ActionMenu items={[{ label: 'View timesheet', icon: <EyeIcon /> }, { label: 'Edit entry', icon: <EditIcon /> }]} />} />
        </TableCard>
      </Page>
    </Screen>
  );
}

type Cell = { h: string; tag?: [Tone, string] } | null;
const ts: { name: string; dept: string; cells: Cell[]; total: string; status: [StatusKind, string] }[] = [
  { name: 'Tobi Adeyemi', dept: 'Engineering', cells: [{ h: '8h 05m' }, { h: '9h 40m', tag: ['violet', 'OT 1h40'] }, { h: '7h 36m', tag: ['amber', 'Late'] }, { h: '8h 12m' }, { h: '—', tag: ['sky', 'Leave'] }], total: '33h 33m', status: ['success', 'Approved'] },
  { name: 'Chioma Eze', dept: 'Finance', cells: [{ h: '8h 00m' }, { h: '8h 10m' }, { h: '8h 02m' }, { h: '7h 20m', tag: ['amber', 'Late'] }, { h: '8h 00m' }], total: '39h 32m', status: ['warning', 'Submitted'] },
  { name: 'Kunle Bello', dept: 'HR', cells: [{ h: '8h 30m' }, { h: '8h 15m' }, { h: '10h 05m', tag: ['violet', 'OT 2h05'] }, { h: '8h 00m' }, { h: '8h 10m' }], total: '43h 00m', status: ['warning', 'Submitted'] },
  { name: 'Emeka Obi', dept: 'Operations', cells: [{ h: '8h 00m' }, { h: '—', tag: ['rose', 'Absent'] }, { h: '8h 04m' }, { h: '8h 00m' }, { h: '7h 58m' }], total: '32h 02m', status: ['danger', 'Queried'] },
  { name: 'Grace Nwosu', dept: 'Engineering', cells: [{ h: '8h 11m' }, { h: '8h 00m' }, { h: '8h 25m' }, { h: '8h 06m' }, null], total: '32h 42m', status: ['neutral', 'Draft'] },
];

function Timesheets() {
  const [tab, setTab] = useState('all');
  const days = ['Mon 21', 'Tue 22', 'Wed 23', 'Thu 24', 'Fri 25'];
  const cols: Column<(typeof ts)[number]>[] = [
    { key: 'name', header: 'Employee', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.dept} /> },
    ...days.map((d, i) => ({
      key: d,
      header: d,
      // Phones: the five days collapse to their flags (overtime, late, leave); the total says the rest.
      mobile: i === 0 ? ('meta' as const) : ('hide' as const),
      mobileBare: true,
      mobileRender: i === 0 ? (r: (typeof ts)[number]) => {
        const tags = r.cells.flatMap((c, j) => (c?.tag ? [<Tag key={j} tone={c.tag[0]}>{days[j].slice(0, 3)} · {c.tag[1]}</Tag>] : []));
        return tags.length ? <span className="flex flex-wrap gap-1">{tags}</span> : null;
      } : undefined,
      render: (r: (typeof ts)[number]) => {
        const c = r.cells[i];
        if (!c) return <span className="text-fg-faint">—</span>;
        return <div className="flex flex-col items-start gap-0.5"><span className="tabular-nums">{c.h}</span>{c.tag && <Tag tone={c.tag[0]}>{c.tag[1]}</Tag>}</div>;
      },
    })),
    { key: 'total', header: 'Total', align: 'right', mobileRender: (r) => <span className="font-semibold tabular-nums text-fg">{r.total}</span>, render: (r) => <span className="font-semibold text-fg">{r.total}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
  ];
  return (
    <Screen page="human-resources/timesheets" crumbs={[{ label: 'HR' }, { label: 'Timesheets' }]}>
      <Page entrance="human-resources/timesheets">
        <PageHeader
          title="Timesheets"
          description="Week of 21–25 October 2024"
          actions={<><Button variant="secondary" iconOnly aria-label="Previous week"><ChevronLeftIcon /></Button><Button variant="secondary" iconOnly aria-label="Next week"><ChevronRightIcon /></Button><Button leadingIcon={<TickCircleIcon />}>Approve submitted</Button></>}
        />
        <Callout kind="info" title="2 timesheets are waiting for your approval" action={<Button size="sm" variant="tertiary">Review</Button>}>Submitted timesheets lock once approved and feed the November pay run.</Callout>
        <TableCard
          summary={<SummaryStrip segments={[{ label: 'Hours logged', value: '9,412h', context: '248 employees' }, { label: 'Overtime', value: '186h', context: '31 employees' }, { label: 'Awaiting approval', value: '42', context: 'timesheets', tone: 'amber' }, { label: 'Queried', value: '3', context: 'timesheets', tone: 'rose' }]} />}
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'submitted', label: 'Submitted' }, { id: 'approved', label: 'Approved' }, { id: 'queried', label: 'Queried' }]} />}
          toolbar={<TableToolbar start={<><SearchInput placeholder="Search employees" /><FilterChip label="Department" /><FilterChip label="Tag" /></>} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}
          footer={<Pagination page={1} pageSize={5} total={248} noun="timesheets" />}
        >
          <Table columns={cols} rows={ts} rowKey={(r) => r.name} selectable rowActions={() => <ActionMenu items={[{ label: 'View', icon: <EyeIcon /> }, { label: 'Approve', icon: <TickCircleIcon /> }, { label: 'Query', icon: <WarningIcon /> }]} />} />
        </TableCard>
      </Page>
    </Screen>
  );
}

type TeamRow = { id: string; name: string; icon: JSX.Element; headcount: number; attendance: number; leave: number; overtime: string; payroll: [StatusKind, string] };
const teamRows: TeamRow[] = [
  { id: 'ops', name: 'Operations', icon: <BoxIcon />, headcount: 214, attendance: 96, leave: 7, overtime: '612 h', payroll: ['success', 'Approved'] },
  { id: 'proj', name: 'Projects', icon: <BriefcaseIcon />, headcount: 52, attendance: 78, leave: 4, overtime: '318 h', payroll: ['warning', 'In review'] },
  { id: 'fin', name: 'Finance', icon: <CalculatorIcon />, headcount: 26, attendance: 98, leave: 1, overtime: '40 h', payroll: ['success', 'Approved'] },
  { id: 'sales', name: 'Sales', icon: <TrendUpIcon />, headcount: 64, attendance: 91, leave: 3, overtime: '122 h', payroll: ['neutral', 'Draft'] },
];
const teamCols: Column<TeamRow>[] = [
  { key: 'name', header: 'Team', primary: true, render: (r) => <span className="flex items-center gap-2.5"><IconBadge icon={r.icon} /><span className="font-medium text-fg">{r.name}</span></span> },
  { key: 'headcount', header: 'Headcount', align: 'right' },
  { key: 'attendance', header: 'Attendance', align: 'center', render: (r) => <Meter value={r.attendance} aria-label={`${r.name} attendance`} /> },
  { key: 'leave', header: 'On leave', align: 'right' },
  { key: 'overtime', header: 'Overtime', align: 'right' },
  { key: 'payroll', header: 'Payroll', render: (r) => <StatusPill kind={r.payroll[0]}>{r.payroll[1]}</StatusPill> },
];

function TeamsAtAGlance() {
  const [month, setMonth] = useState('oct');
  return (
    <Stack>
      <Heading level={3}>Teams at a glance</Heading>
      <TableCard
      toolbar={<TableToolbar start={<><SearchInput placeholder="Search teams" /><FilterPopover><Select label="Location" value="all" onChange={() => {}} options={[{ value: 'all', label: 'All locations' }, { value: 'lag', label: 'Lagos HQ' }]} /></FilterPopover></>} end={<><Select size="sm" value={month} onChange={setMonth} options={[{ value: 'oct', label: 'October 2024' }, { value: 'sep', label: 'September 2024' }]} /><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button></>} />}
      footer={<Pagination page={1} pageSize={4} total={12} noun="teams" />}
    >
      <Table columns={teamCols} rows={teamRows} rowKey={(r) => r.id} selectable rowActions={() => <Button size="sm" variant="tertiary">View</Button>} />
      </TableCard>
    </Stack>
  );
}

function HROverview() {
  const [period, setPeriod] = useState('q');
  return (
    <Screen page="human-resources/overview" crumbs={[{ label: 'HR' }, { label: 'Overview' }]}>
      <Page entrance="human-resources/overview">
        <PageHeader title="Human Resources" description="Good morning, Ada. Here's your team today." />
        <Grid cols="4">
          <StatCard icon={<UsersIcon />} tone="violet" label="Headcount" value="248" trend={{ value: '6', direction: 'up', label: 'this month' }} spark={[228, 231, 236, 240, 242, 248]} />
          <StatCard icon={<UserCheckIcon />} tone="green" label="Present today" value="85%" context="212 of 248" />
          <StatCard icon={<PlaneIcon />} tone="sky" label="On leave" value="9" context="4 requests pending" />
          <StatCard icon={<ActivityIcon />} label="Open roles" value="7" context="38 candidates" />
        </Grid>
        <Grid cols="main-side">
          <Card title="Headcount" caption="By department" actions={<Select size="sm" value={period} onChange={setPeriod} options={[{ value: 'q', label: 'This quarter' }, { value: 'y', label: 'This year' }]} />}>
            <BarChart height="md" mode="grouped" categories={['Engineering', 'Sales', 'Operations', 'Finance', 'HR']} series={[{ name: 'Jul', color: 'chart-3', values: [78, 52, 44, 26, 12] }, { name: 'Oct', color: 'chart-1', values: [86, 55, 47, 28, 12] }]} />
            <Legend className="mt-3" items={[{ label: 'July', color: 'chart-3' }, { label: 'October', color: 'chart-1' }]} />
          </Card>
          <Stack>
            <Card title="Your week" caption="Attendance">
              <DayStrip days={week} legend={false} />
            </Card>
            <Card title="Celebrations" actions={<CardLink>View all</CardLink>}>
              <List>
                <ListItem leading={<Avatar name="Grace Nwosu" size="sm" />} title="Grace Nwosu" subtitle="Birthday · Today" trailing={<Tag tone="violet">Today</Tag>} />
                <ListItem leading={<Avatar name="Kunle Bello" size="sm" />} title="Kunle Bello" subtitle="5 years · 28 Oct" trailing={<span className="size-icon text-brand"><AwardIcon /></span>} />
              </List>
            </Card>
          </Stack>
        </Grid>
        <Grid cols="2">
          <Card title="Pending approvals" caption="4 requests" actions={<CardLink>View all</CardLink>}>
            <List>
              <ListItem leading={<Avatar name="Tobi Adeyemi" size="sm" />} title="Tobi Adeyemi" subtitle="Annual leave · 21–23 Oct" trailing={<div className="flex gap-1.5"><Button size="sm" variant="secondary">Decline</Button><Button size="sm">Approve</Button></div>} />
              <ListItem leading={<Avatar name="Chioma Eze" size="sm" />} title="Chioma Eze" subtitle="Expense claim · ₦48,000" trailing={<div className="flex gap-1.5"><Button size="sm" variant="secondary">Decline</Button><Button size="sm">Approve</Button></div>} />
            </List>
          </Card>
          <Card title="Recent activity" actions={<CardLink>View all</CardLink>}>
            <ActivityTimeline events={[{ icon: <PhoneIcon />, title: 'Interview booked: UI designer', meta: 'Tomorrow, 10:00', time: '1h ago' }, { icon: <UsersIcon />, title: '3 new starters added', meta: 'Engineering', time: 'Yesterday' }]} />
          </Card>
        </Grid>
        <TeamsAtAGlance />
      </Page>
    </Screen>
  );
}

export const Overview: Story = { render: () => <HROverview /> };
export const EmployeeProfileStory: Story = { name: 'Employee profile', render: () => <EmployeeProfile /> };
export const AttendanceStory: Story = { name: 'Attendance', render: () => <Attendance /> };
export const TimesheetsStory: Story = { name: 'Timesheets', render: () => <Timesheets /> };

// The same screens on a phone (390px). UI Rules › Phones.
export const OverviewPhone: Story = { ...Overview, name: 'Overview · phone', parameters: { ...Overview.parameters, ...onPhone } };
export const EmployeeProfileStoryPhone: Story = { ...EmployeeProfileStory, name: 'Employee profile · phone', parameters: { ...EmployeeProfileStory.parameters, ...onPhone } };
export const AttendanceStoryPhone: Story = { ...AttendanceStory, name: 'Attendance · phone', parameters: { ...AttendanceStory.parameters, ...onPhone } };
export const TimesheetsStoryPhone: Story = { ...TimesheetsStory, name: 'Timesheets · phone', parameters: { ...TimesheetsStory.parameters, ...onPhone } };
