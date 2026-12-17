import type { Meta, StoryObj } from '@storybook/react';
import { Meter } from './Meter';
import { TableCard, TableToolbar } from '../TableCard/TableCard';
import { Table, type Column } from '../Table/Table';
import { SearchInput } from '../SearchInput/SearchInput';
import { Button } from '../Button/Button';
import { StatusPill, type StatusKind } from '../StatusPill/StatusPill';
import { IconBadge } from '../IconBadge/IconBadge';
import { Pagination } from '../Pagination/Pagination';
import { BriefcaseIcon, CalculatorIcon, DownloadIcon, TrendUpIcon, BoxIcon } from '../../icons';

const meta = { title: 'Components/Data display/Meter', component: Meter, parameters: { layout: 'padded' }, args: { value: 96 } } satisfies Meta<typeof Meter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Gauge: Story = { render: () => <div className="flex items-end gap-6">{[98, 91, 78, 52].map((v) => <Meter key={v} value={v} aria-label="Attendance" />)}</div> };
export const Bar: Story = { render: () => <div className="flex w-popover flex-col gap-3">{[98, 78, 52].map((v) => <Meter key={v} variant="bar" value={v} aria-label="Onboarding done" />)}</div> };
/** Lower is better: budget used turns amber past 15% over the safe line, rose past 40%. */
export const LowerIsBetter: Story = { name: 'Lower is better', render: () => <div className="flex w-popover flex-col gap-3">{[42, 88, 97].map((v) => <Meter key={v} variant="bar" direction="down" thresholds={{ warning: 20, critical: 5 }} value={v} aria-label="Budget used" />)}</div> };
export const FixedTone: Story = { name: 'Fixed tone (no thresholds)', render: () => <div className="flex items-end gap-6"><Meter value={64} tone="brand" /><Meter value={64} tone="sky" /><Meter variant="bar" value={64} tone="violet" className="w-col-sm" /></div> };

type Team = { id: string; name: string; icon: JSX.Element; tone: 'brand' | 'violet' | 'green' | 'amber'; headcount: number; attendance: number; budget: number; leave: number; overtime: string; payroll: [StatusKind, string] };
const teams: Team[] = [
  { id: 'ops', name: 'Operations', icon: <BoxIcon />, tone: 'brand', headcount: 214, attendance: 96, budget: 71, leave: 7, overtime: '612 h', payroll: ['success', 'Approved'] },
  { id: 'proj', name: 'Projects', icon: <BriefcaseIcon />, tone: 'violet', headcount: 52, attendance: 78, budget: 93, leave: 4, overtime: '318 h', payroll: ['warning', 'In review'] },
  { id: 'fin', name: 'Finance', icon: <CalculatorIcon />, tone: 'green', headcount: 26, attendance: 98, budget: 64, leave: 1, overtime: '40 h', payroll: ['success', 'Approved'] },
  { id: 'sales', name: 'Sales', icon: <TrendUpIcon />, tone: 'amber', headcount: 64, attendance: 91, budget: 82, leave: 3, overtime: '122 h', payroll: ['info', 'Draft'] },
];

function Teams({ variant }: { variant: 'gauge' | 'bar' }) {
  const cols: Column<Team>[] = [
    { key: 'name', header: 'Team', primary: true, render: (r) => <span className="flex items-center gap-2.5"><IconBadge icon={r.icon} tone={r.tone} /><span className="font-medium text-fg">{r.name}</span></span> },
    { key: 'headcount', header: 'Headcount', align: 'right' },
    { key: 'attendance', header: 'Attendance', width: variant === 'bar' ? '140px' : undefined, render: (r) => <Meter variant={variant} value={r.attendance} aria-label={`${r.name} attendance`} /> },
    { key: 'budget', header: 'Payroll budget used', width: '160px', render: (r) => <Meter variant="bar" direction="down" thresholds={{ warning: 15, critical: 5 }} value={r.budget} aria-label={`${r.name} budget used`} /> },
    { key: 'leave', header: 'On leave', align: 'right' },
    { key: 'overtime', header: 'Overtime', align: 'right' },
    { key: 'payroll', header: 'Payroll', render: (r) => <StatusPill kind={r.payroll[0]}>{r.payroll[1]}</StatusPill> },
  ];
  return (
    <TableCard
      toolbar={<TableToolbar start={<SearchInput placeholder="Search teams" />} end={<Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>} />}
      footer={<Pagination page={1} pageSize={4} total={12} noun="teams" />}
    >
      <Table columns={cols} rows={teams} rowKey={(r) => r.id} selectable />
    </TableCard>
  );
}
/** Attendance as a gauge (the rate is the point), budget used as a bar (progress towards a limit). */
export const InATable: Story = { name: 'In a table (gauge)', parameters: { layout: 'padded' }, render: () => <div className="max-w-page"><Teams variant="gauge" /></div> };
/** The same table with attendance switched to bars: same props, only `variant` changes. */
export const InATableBars: Story = { name: 'In a table (bar)', render: () => <div className="max-w-page"><Teams variant="bar" /></div> };
