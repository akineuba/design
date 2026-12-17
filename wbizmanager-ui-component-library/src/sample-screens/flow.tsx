// Story-only helpers shared by the interactive sample screens: one story per module, with pages,
// tabs, panels and toasts all driven by clicks. See Attendance.stories.tsx for the original pattern.
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Page, Grid } from '../components/Grid/Grid';
import { Button } from '../components/Button/Button';
import { Card } from '../components/Card/Card';
import { EmptyState } from '../components/EmptyState/EmptyState';
import { Skeleton, SkeletonCard, SkeletonStatCard } from '../components/Skeleton/Skeleton';
import { TableCard } from '../components/TableCard/TableCard';
import { Table } from '../components/Table/Table';
import type { Crumb } from '../components/TopBar/TopBar';
import { appMenu, appFooterMenu, findNode, flattenMenu } from '../navigation/menu';
import { useFirstVisit, resetFirstVisits } from '../utils/useFirstVisit';
import { CompassIcon } from '../icons';

/** Replay every entrance each time the story opens (a real app plays each one once per session). */
export function useReplayEntrances() {
  useState(() => resetFirstVisits());
}

/** Row keys that flash once after a change, then clear so revisiting the page doesn't replay it. */
export function useFlash() {
  const [keys, setKeys] = useState<string[]>([]);
  const flash = (...k: string[]) => {
    setKeys((v) => [...v, ...k]);
    window.setTimeout(() => setKeys((v) => v.filter((x) => !k.includes(x))), 1700);
  };
  return [keys, flash] as const;
}

/** A moment of work (saving, syncing): true for `ms`, then calls `done`. */
export function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const run = (key: string, done: () => void, ms = 900) => {
    setBusy(key);
    window.setTimeout(() => { setBusy(null); done(); }, ms);
  };
  return [busy, run] as const;
}

const all = [...appMenu, ...appFooterMenu];
const index = flattenMenu(all);

/** Breadcrumb for a menu page ("HR › Payroll › Pay runs"), plus any record crumbs after it. */
export function crumbsFor(id: string, go?: (id: string) => void, ...extra: Crumb[]): Crumb[] {
  const hit = index.find((r) => r.id === id);
  if (!hit) return extra;
  const trail = hit.path.map((label) => ({ label: all.find((m) => m.label === label)?.shortLabel ?? label.replace(/ Management$/, '') }));
  const label = hit.label.replace(/ Management$/, '');
  const self: Crumb = extra.length && go ? { label, href: '#', onClick: () => go(id) } : { label };
  return [...trail, self, ...extra];
}
export const labelOf = (id: string) => findNode(all, id)?.label ?? id;

/**
 * One page of the flow. The first time it opens it shows its skeleton for a moment (as if loading),
 * then plays its entrance; coming back shows it at rest. The page the story opens on skips the
 * skeleton (pass none).
 */
export function View({ id, skeleton, children }: { id: string; skeleton?: ReactNode; children: ReactNode }) {
  const first = useFirstVisit(`${id}#load`);
  const [loading, setLoading] = useState(first && Boolean(skeleton));
  useEffect(() => {
    document.querySelector('main')?.scrollTo?.({ top: 0 });
  }, []);
  useEffect(() => {
    if (!loading) return;
    const t = window.setTimeout(() => setLoading(false), 700);
    return () => window.clearTimeout(t);
  }, [loading]);
  if (loading) return <Page key="loading"><div className="contents" aria-busy>{skeleton}</div></Page>;
  return <Page key="ready" entrance={id}>{children}</Page>;
}

/** Tabs inside a page: a skeleton the first time a tab opens, then its entrance; later visits fade in. */
export function TabPanel({ scope, id, skeleton, offset, children }: { scope: string; id: string; skeleton?: ReactNode; offset?: boolean; children: ReactNode }) {
  const first = useFirstVisit(`${scope}/${id}`);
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

/* ---------------------------------------------------------------- skeletons */

export function SkeletonHeader() {
  return (
    <div className="flex flex-col gap-2 py-1">
      <Skeleton width={180} height={22} />
      <Skeleton width={280} />
    </div>
  );
}

export function SkeletonStats({ n = 4 }: { n?: number }) {
  return <Grid cols={n === 3 ? '3' : '4'}>{Array.from({ length: n }, (_, i) => <SkeletonStatCard key={i} />)}</Grid>;
}

export function SkeletonTable({ headers, rows = 6 }: { headers: string[]; rows?: number }) {
  return (
    <TableCard>
      <Table columns={headers.map((h) => ({ key: h, header: h }))} rows={[] as Record<string, string>[]} rowKey={() => ''} loading={rows} />
    </TableCard>
  );
}

/** Dashboard-shaped skeleton: header, stat cards, a chart beside a list. */
export function SkeletonDashboard() {
  return (
    <>
      <SkeletonHeader />
      <SkeletonStats />
      <Grid cols="2-1"><SkeletonCard title="" body="chart" /><SkeletonCard title="" body="list" /></Grid>
    </>
  );
}

/** List-page skeleton: header and a table. */
export function SkeletonList({ headers }: { headers: string[] }) {
  return (
    <>
      <SkeletonHeader />
      <SkeletonTable headers={headers} />
    </>
  );
}

/* ---------------------------------------------------------------- pages outside the sample */

/** Any menu page the sample doesn't build opens here, so the menu stays usable. */
export function NotInSample({ id, covered, onGo }: { id: string; covered: string[]; onGo: (id: string) => void }) {
  return (
    <View id={`${id}#placeholder`}>
      <Card>
        <EmptyState
          icon={<CompassIcon />}
          title={`${labelOf(id)} isn’t part of this sample`}
          description={`This sample screen covers ${covered.map(labelOf).join(', ').replace(/, ([^,]*)$/, ' and $1')}. The rest of the menu works, so you can still find your way around.`}
          action={<div className="flex flex-wrap justify-center gap-2">{covered.map((c, i) => <Button key={c} variant={i ? 'secondary' : 'primary'} onClick={() => onGo(c)}>{labelOf(c)}</Button>)}</div>}
        />
      </Card>
    </View>
  );
}
