import { useMemo, useState, type ReactNode } from 'react';
import { Avatar } from '../Avatar/Avatar';
import { Button } from '../Button/Button';
import { Tag } from '../Tag/Tag';
import { ChevronRightIcon } from '../../icons';
import { toneBg, toneDot, toneInk, type Tone } from '../../utils/tones';
import { cx } from '../../utils/cx';

export interface OrgPerson {
  id: string;
  name: string;
  title: string;
  /** Department (or any grouping). Groups are listed in the order they first appear. */
  group: string;
  /** Who they report to. Leave empty for heads of department and for people with no working supervisor. */
  managerId?: string | null;
  /** True when their supervisor has left or was never set. Shown in an amber dashed group. */
  noSupervisor?: boolean;
  src?: string;
  /** Status tags shown on the focused person (e.g. "On leave today"). */
  tags?: { label: string; tone: Tone }[];
}

export interface OrgNavigatorProps {
  people: OrgPerson[];
  /** The person everyone reports to in the end, shown above heads of department. */
  top?: { name: string; title: string; src?: string };
  /** Rings people that match (a filter) and fades everyone else. */
  highlight?: { match: (p: OrgPerson) => boolean; tone: Tone };
  focusId?: string;
  defaultFocusId?: string;
  onFocusChange?: (p: OrgPerson) => void;
  /** Adds an "Assign supervisor" button to the no-supervisor group. */
  onAssign?: (group: string, people: OrgPerson[]) => void;
  /** Peers shown either side of the focused person before "+n more". */
  maxPeers?: number;
  className?: string;
}

const ringOf: Record<Tone, string> = {
  brand: 'ring-brand', amber: 'ring-amber-fill', violet: 'ring-violet-fill', sky: 'ring-sky-fill', green: 'ring-green-fill', rose: 'ring-rose-fill', grey: 'ring-grey-fill',
};

const Connector = ({ dashed }: { dashed?: boolean }) => <span aria-hidden className={cx('mx-auto block h-3 w-0 border-l', dashed ? 'border-dashed border-amber-fill' : 'border-line-strong')} />;

/**
 * One person in focus: their manager above, teammates either side, the people who report to them below.
 * Click anyone to move the focus to them. A department list on the left jumps to each head.
 */
export function OrgNavigator({ people, top, highlight, focusId, defaultFocusId, onFocusChange, onAssign, maxPeers = 4, className }: OrgNavigatorProps) {
  const byId = useMemo(() => Object.fromEntries(people.map((p) => [p.id, p])), [people]);
  const groups = useMemo(() => [...new Set(people.map((p) => p.group))], [people]);
  const inGroup = (g: string) => people.filter((p) => p.group === g);
  const headOf = (g: string) => inGroup(g).find((p) => !p.managerId && !p.noSupervisor) ?? inGroup(g)[0];
  const reportsOf = (id: string) => people.filter((p) => p.managerId === id);

  const [own, setOwn] = useState(defaultFocusId ?? headOf(groups[0])?.id);
  const focus = byId[focusId ?? own] ?? people[0];
  const go = (p: OrgPerson) => { setOwn(p.id); onFocusChange?.(p); };

  const hit = (p: OrgPerson) => !!highlight && highlight.match(p);
  const faded = (p: OrgPerson) => !!highlight && !highlight.match(p);
  const ring = (p: OrgPerson, offset = 'ring-offset-2') => (hit(p) ? cx('ring-2 ring-offset-surface', offset, ringOf[highlight!.tone]) : '');
  const countIn = (g: string) => (highlight ? inGroup(g).filter(highlight.match).length : 0);

  const mgr = focus.managerId ? byId[focus.managerId] : null;
  const team = reportsOf(focus.id);
  const peers = focus.managerId ? reportsOf(focus.managerId).filter((p) => p.id !== focus.id) : [];
  const shown = peers.slice(0, maxPeers);
  const leftN = Math.ceil(shown.length / 2);
  const isHead = headOf(focus.group)?.id === focus.id;
  const unassigned = isHead ? inGroup(focus.group).filter((p) => p.noSupervisor && p.id !== focus.id) : [];

  const chain: string[] = [];
  for (let m = focus.managerId; m; m = byId[m]?.managerId) chain.push(byId[m].name);
  if (!focus.noSupervisor && top) chain.push(`${top.name} (${top.title})`);

  const Face = ({ p, sub }: { p: OrgPerson; sub?: string }) => (
    <button type="button" onClick={() => go(p)} title={`${p.name} · ${p.title}`}
      className={cx('flex w-col-sm flex-col items-center gap-1 rounded-lg p-1.5 text-center transition-[background-color,opacity] duration-fast hover:bg-surface-hover', faded(p) && 'opacity-40')}>
      <span className={cx('rounded-full', ring(p), p.noSupervisor && !hit(p) && 'outline-2 outline-offset-2 outline-dashed outline-amber-fill')}><Avatar name={p.name} src={p.src} size="md" /></span>
      <span className="w-full truncate text-caption font-semibold text-fg">{p.name}</span>
      <span className="w-full truncate text-2xs text-fg-muted">{sub ?? p.title}</span>
    </button>
  );
  const Count = ({ g }: { g: string }) => { const k = countIn(g); return k > 0 ? <span className={cx('inline-flex items-center gap-1 rounded-full px-1.5 text-2xs font-semibold tabular-nums', toneBg[highlight!.tone], toneInk[highlight!.tone])}><span className={cx('size-dot rounded-full', toneDot[highlight!.tone])} />{k}</span> : null; };

  let above: ReactNode;
  if (mgr) above = <Face p={mgr} sub={`Manager · ${mgr.title}`} />;
  else if (focus.noSupervisor) above = <span className="rounded-full border border-dashed border-amber-fill bg-amber-bg px-3 py-1 text-caption font-semibold text-amber-ink">No working supervisor</span>;
  else if (top) above = <span className="inline-flex items-center gap-2 rounded-full border border-line py-0.5 pl-0.5 pr-3 text-caption"><Avatar name={top.name} src={top.src} size="xs" /><span className="text-fg">{top.name} · {top.title}</span></span>;

  return (
    <div className={cx('flex flex-col gap-4', className)}>
      <div className="grid gap-4 md:grid-cols-[var(--spacing-menu)_minmax(0,1fr)]">
        <nav aria-label="Departments" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0 md:pb-0">
          <span className="mb-1 hidden text-caption font-semibold uppercase md:block tracking-wide text-fg-muted">Departments</span>
          {groups.map((g) => {
            const h = headOf(g); const on = focus.group === g;
            return (
              <button key={g} type="button" onClick={() => go(h)} aria-current={on || undefined}
                className={cx('flex shrink-0 items-center gap-2 rounded-md border px-1.5 py-1 text-left transition-colors duration-fast md:border-transparent', on ? 'border-line bg-surface-panel' : 'border-line hover:bg-surface-hover')}>
                <Avatar name={h.name} src={h.src} size="xs" />
                <span className={cx('min-w-0 truncate text-sm md:flex-1', on ? 'font-medium text-fg' : 'text-fg')}>{g}</span>
                <Count g={g} />
                <span className="text-caption tabular-nums text-fg-muted">{inGroup(g).length}</span>
              </button>
            );
          })}
        </nav>

        <div key={focus.id} className="flex min-w-0 animate-fade-in flex-col items-center">
          {above}
          {above && <Connector dashed={focus.noSupervisor} />}
          <div className="flex max-w-full items-center gap-2 overflow-x-auto">
            {shown.slice(0, leftN).map((p) => <Face key={p.id} p={p} />)}
            <div className="flex shrink-0 flex-col items-center gap-1.5 rounded-xl border border-brand bg-brand-subtle px-5 py-3 text-center">
              <span className={cx('rounded-full', ring(focus))}><Avatar name={focus.name} src={focus.src} size="xl" /></span>
              <span className="text-title font-semibold text-fg">{focus.name}</span>
              <span className="text-caption text-fg-muted">{focus.title} · {focus.group}</span>
              {(focus.noSupervisor || focus.tags?.length) ? (
                <span className="flex flex-wrap justify-center gap-1">
                  {focus.noSupervisor && <Tag tone="amber">No working supervisor</Tag>}
                  {focus.tags?.map((t) => <Tag key={t.label} tone={t.tone}>{t.label}</Tag>)}
                </span>
              ) : null}
            </div>
            {shown.slice(leftN).map((p) => <Face key={p.id} p={p} />)}
          </div>
          {peers.length > shown.length && <span className="mt-1 text-caption text-fg-muted">+{peers.length - shown.length} more with the same manager</span>}

          {team.length > 0 && (
            <>
              <Connector />
              <div className="flex w-full flex-col items-center gap-1 border-t border-line-strong pt-2">
                <span className="text-caption font-semibold uppercase tracking-wide text-fg-muted">Reports to {focus.name.split(' ')[0]} · {team.length}</span>
                <div className="flex flex-wrap justify-center gap-1">
                  {team.map((p) => <Face key={p.id} p={p} sub={reportsOf(p.id).length ? `${p.title} · ${reportsOf(p.id).length}` : undefined} />)}
                </div>
              </div>
            </>
          )}

          {unassigned.length > 0 && (
            <div className="mt-3 flex w-full flex-col items-center gap-1 rounded-lg border border-dashed border-amber-fill bg-amber-bg p-2">
              <div className="flex w-full flex-wrap items-center justify-center gap-x-3 gap-y-1">
                <span className="text-caption font-semibold text-amber-ink">In {focus.group} without a working supervisor · {unassigned.length}</span>
                {onAssign && <Button size="sm" variant="secondary" onClick={() => onAssign(focus.group, unassigned)}>Assign supervisor</Button>}
              </div>
              <div className="flex flex-wrap justify-center gap-1">{unassigned.map((p) => <Face key={p.id} p={p} />)}</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-t border-line-subtle pt-3 text-caption">
        <span className="font-semibold text-fg">{focus.name}</span>
        {chain.map((x) => (
          <span key={x} className="inline-flex items-center gap-1.5">
            <span className="size-icon-xs text-fg-faint"><ChevronRightIcon /></span>
            <span className="text-fg-muted">reports to {x}</span>
          </span>
        ))}
        {focus.noSupervisor && <span className="text-amber-ink">· doesn’t report to anyone yet</span>}
      </div>
    </div>
  );
}
