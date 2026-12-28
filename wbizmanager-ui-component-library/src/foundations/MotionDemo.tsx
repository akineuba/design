import { useState, type ReactNode } from 'react';
import tokens from '../../tokens/tokens.json';
import { Button } from '../components/Button/Button';
import { Tabs } from '../components/Tabs/Tabs';
import { Switch } from '../components/Switch/Switch';
import { Checkbox } from '../components/Checkbox/Checkbox';
import { Accordion, AccordionItem } from '../components/Accordion/Accordion';
import { Select } from '../components/Select/Select';
import { Modal } from '../components/Modal/Modal';
import { SidePanel } from '../components/SidePanel/SidePanel';
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { Table, type Column } from '../components/Table/Table';
import { StatusPill } from '../components/StatusPill/StatusPill';
import { Page, Grid } from '../components/Grid/Grid';
import { StatCard } from '../components/StatCard/StatCard';
import { Card } from '../components/Card/Card';
import { BarChart } from '../components/Charts/BarChart';
import { LineChart } from '../components/Charts/LineChart';
import { Meter } from '../components/Meter/Meter';
import { ProgressBar } from '../components/ProgressBar/ProgressBar';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { AppNavMenu } from '../components/NavMenu/AppNavMenu';
import { appMenu } from '../navigation/menu';
import { resetFirstVisits } from '../utils/useFirstVisit';
import { PlusIcon, RefreshIcon, UsersIcon, WalletIcon, ReceiptIcon, TrashIcon } from '../icons';

type Leaf = { value: string; note?: string };
const entries = (g: Record<string, unknown>) => Object.entries(g).filter(([k]) => !k.startsWith('$')) as [string, Leaf][];

function Section({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold text-fg">{title}</h2>
        <p className="mt-0.5 max-w-paper text-base text-fg-muted">{intro}</p>
      </div>
      {children}
    </section>
  );
}

function Demo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-3.5">
      <p className="text-caption font-semibold uppercase tracking-wide text-fg-muted">{label}</p>
      {children}
    </div>
  );
}

/** Durations and curves, each with a dot you can send across its track. */
export function MotionTokens() {
  const [on, setOn] = useState(false);
  const dur = entries(tokens.duration as Record<string, unknown>);
  const ease = entries(tokens.ease as Record<string, unknown>);
  return (
    <Section title="Timing" intro="Calm but slightly expressive: things arrive quickly and settle softly, small pop-ins overshoot a touch, and anything leaving is quicker than it arrived.">
      <div><Button size="sm" onClick={() => setOn((v) => !v)}>Play</Button></div>
      <div className="grid gap-3 md:grid-cols-2">
        <Demo label="Durations (with ease.out)">
          {dur.filter(([k]) => k !== 'stagger').map(([k, t]) => (
            <div key={k} className="grid grid-cols-[88px_1fr] items-center gap-3">
              <span className="text-sm"><span className="font-semibold text-fg">{k}</span> <span className="text-fg-muted">{t.value}</span></span>
              <div className="relative h-5 rounded-full bg-surface-panel">
                <span className="absolute top-1/2 size-3 -translate-y-1/2 rounded-full bg-brand" style={{ left: on ? 'calc(100% - 16px)' : 4, transition: `left var(--wbiz-duration-${k}) var(--wbiz-ease-out)` }} />
              </div>
              <span />
              <span className="-mt-2 text-caption text-fg-muted">{t.note}</span>
            </div>
          ))}
        </Demo>
        <Demo label="Curves (over 720ms)">
          {ease.map(([k, t]) => (
            <div key={k} className="grid grid-cols-[88px_1fr] items-center gap-3">
              <span className="text-sm font-semibold text-fg">{k}</span>
              <div className="relative h-5 rounded-full bg-surface-panel">
                <span className="absolute top-1/2 size-3 -translate-y-1/2 rounded-full bg-brand" style={{ left: on ? 'calc(100% - 16px)' : 4, transition: `left 720ms var(--wbiz-ease-${k})` }} />
              </div>
              <span />
              <span className="-mt-2 text-caption text-fg-muted">{t.note}</span>
            </div>
          ))}
        </Demo>
      </div>
    </Section>
  );
}

type Row = { id: string; name: string; amount: string; status: 'Paid' | 'Overdue' | 'Draft' };
const startRows: Row[] = [
  { id: 'INV-0418', name: 'Quantum Solutions', amount: '₦1,420,000', status: 'Paid' },
  { id: 'INV-0417', name: 'Northwind Retail', amount: '₦845,500', status: 'Overdue' },
  { id: 'INV-0416', name: 'Bluechip Foods', amount: '₦415,000', status: 'Paid' },
];
const cols: Column<Row>[] = [
  { key: 'id', header: 'Invoice', primary: true },
  { key: 'name', header: 'Customer' },
  { key: 'amount', header: 'Amount', align: 'right' },
  { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status === 'Paid' ? 'success' : r.status === 'Draft' ? 'neutral' : 'danger'}>{r.status}</StatusPill> },
];

/** Every interaction animation, live. */
export function MotionInteractions() {
  const [tab, setTab] = useState('all');
  const [sw, setSw] = useState(true);
  const [ck, setCk] = useState(false);
  const [period, setPeriod] = useState('q');
  const [modal, setModal] = useState(false);
  const [panel, setPanel] = useState(false);
  const [rows, setRows] = useState(startRows);
  const [flash, setFlash] = useState<string[]>([]);
  const [sel, setSel] = useState<string[]>([]);
  const addRow = () => {
    const id = `INV-0${419 + rows.length - 3}`;
    setRows((r) => [{ id, name: 'Lagos Tech Hub', amount: '₦640,000', status: 'Draft' }, ...r]);
    setFlash([id]);
  };
  return (
    <Section title="Interactions" intro="These always play. They answer the click: something pressed, something opened, something moved. Try each one.">
      <div className="grid items-start gap-3 md:grid-cols-3">
        <Demo label="Buttons: colour 120ms, press 0.97">
          <div className="flex flex-wrap gap-2"><Button>Approve</Button><Button variant="secondary">Download</Button><Button variant="destructive">Cancel</Button></div>
        </Demo>
        <Demo label="Tabs: underline slides (spring)">
          <Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'draft', label: 'Draft' }, { id: 'sent', label: 'Sent' }, { id: 'overdue', label: 'Overdue' }]} />
        </Demo>
        <Demo label="Switch, checkbox, select">
          <div className="flex items-center gap-4">
            <Switch checked={sw} onChange={setSw} />
            <Checkbox label="Send copy" checked={ck} onChange={() => setCk((v) => !v)} />
            <Select size="sm" value={period} onChange={setPeriod} options={[{ value: 'q', label: 'This quarter' }, { value: 'y', label: 'This year' }]} />
          </div>
        </Demo>
        <Demo label="Accordion: height 280ms">
          <Accordion defaultOpen={['a']}>
            <AccordionItem value="a" title="Bank details">GTBank ••4821 · Current account</AccordionItem>
            <AccordionItem value="b" title="Tax">TIN 20381144-0001 · VAT registered</AccordionItem>
          </Accordion>
        </Demo>
        <Demo label="Modal and side panel: in 280ms, out 160ms">
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setModal(true)}>Open modal</Button>
            <Button variant="secondary" onClick={() => setPanel(true)}>Open panel</Button>
          </div>
        </Demo>
        <Demo label="Menu drill-down: open Recruitment, then go back">
          <div className="h-[340px] w-nav overflow-hidden rounded-lg border border-line-subtle">
            <AppNavMenu menu={appMenu} page="human-resources/overview" />
          </div>
        </Demo>
      </div>
      <Demo label="Table: new row glows, ticked rows tint, bulk bar drops in">
        <TableCard
          toolbar={<TableToolbar end={<Button size="sm" leadingIcon={<PlusIcon />} onClick={addRow}>Add invoice</Button>} />}
          bulkBar={sel.length > 0 ? <BulkBar count={sel.length} onClear={() => setSel([])} actions={<Button size="sm" variant="destructive" leadingIcon={<TrashIcon />}>Delete</Button>} /> : undefined}
        >
          <Table columns={cols} rows={rows} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} flashKeys={flash} />
        </TableCard>
      </Demo>
      <Modal open={modal} onClose={() => setModal(false)} title="New department" footer={<><Button variant="destructive" onClick={() => setModal(false)}>Cancel</Button><Button onClick={() => setModal(false)}>Save</Button></>}>
        A modal fades the page and scales up from 97%. Closing is quicker.
      </Modal>
      <SidePanel open={panel} onClose={() => setPanel(false)} title="Quantum Solutions" meta="CUS-0042" footer={<><Button variant="destructive" onClick={() => setPanel(false)}>Close</Button><Button>Edit</Button></>}>
        <p className="text-base">Side panels slide in from the right over a fading backdrop, and slide out faster.</p>
      </SidePanel>
    </Section>
  );
}

/** A small page that plays its first-visit entrance; Replay forgets the visit and plays it again. */
export function MotionEntrance() {
  const [run, setRun] = useState(0);
  return (
    <Section title="First visit to a page" intro="The first time a page is opened in a session, its sections fade up in reading order (cards 45ms apart), then charts grow, lines draw and meters fill. Coming back to the page shows it at rest. No number count-up.">
      <div><Button size="sm" variant="secondary" leadingIcon={<RefreshIcon />} onClick={() => { resetFirstVisits(); setRun((r) => r + 1); }}>Replay</Button></div>
      <div className="rounded-xl border border-line bg-surface-page">
        <Page key={run} entrance="foundations/motion-demo">
          <PageHeader title="Payroll" description="October 2024 · 248 employees on payroll" />
          <Grid cols="3">
            <StatCard icon={<WalletIcon />} label="Net pay · Oct" value="₦15.2M" trend={{ value: '4.2%', direction: 'up', label: 'vs Sep' }} spark={[11, 12, 12.4, 13, 14.6, 15.2]} />
            <StatCard icon={<ReceiptIcon />} tone="violet" label="PAYE tax · Oct" value="₦2.8M" context="Due 10 Nov" />
            <StatCard icon={<UsersIcon />} tone="violet" label="Employees paid" value="248" context="6 joined this month" />
          </Grid>
          <Grid cols="2">
            <Card title="Payroll cost" caption="₦ millions">
              <BarChart height="sm" categories={['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']} series={[{ name: 'Net pay', color: 'chart-1', values: [11, 12, 12.4, 13, 14.6, 15.2] }, { name: 'Tax', color: 'chart-3', values: [2, 2.1, 2.2, 2.4, 2.6, 2.8] }]} />
            </Card>
            <Card title="Headcount" caption="Last 6 months">
              <LineChart height="sm" area categories={['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct']} series={[{ name: 'Headcount', values: [228, 231, 236, 240, 242, 248] }]} />
            </Card>
          </Grid>
          <Grid cols="2">
            <Card title="Attendance by team">
              <div className="flex items-center justify-around py-2">
                {[96, 78, 98, 91].map((v) => <Meter key={v} value={v} aria-label="Attendance" />)}
              </div>
            </Card>
            <Card title="Budget">
              <div className="flex flex-col gap-3">
                <ProgressBar label="Operations" meta="₦18.2M of ₦25M" value={18.2} max={25} />
                <ProgressBar label="Marketing" meta="₦7.9M of ₦8M" value={7.9} max={8} tone="amber" />
              </div>
            </Card>
          </Grid>
        </Page>
      </div>
    </Section>
  );
}
