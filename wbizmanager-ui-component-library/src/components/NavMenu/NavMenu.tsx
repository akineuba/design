import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useDismiss } from '../../utils/useDismiss';
import { cx } from '../../utils/cx';
import { StarIcon, ChevronLeftIcon, ChevronRightIcon, PanelCloseIcon, PanelOpenIcon, SearchIcon } from '../../icons';
import { Logo } from '../Logo/Logo';
import { Kbd } from '../Kbd/Kbd';

export interface NavModule {
  id: string;
  /** Short label under the icon (one word: "Accounts", "HR"). */
  label: string;
  icon: ReactNode;
}

export interface NavPage {
  id: string;
  label: string;
  /** Has sub-pages: shows › and opens them in the section panel. */
  hasChildren?: boolean;
  /** Where the page lives ("Sales › Invoices"), under the label in Starred and Recent. */
  path?: string;
}

export interface NavSection {
  /** Back link to the parent level ("Human Resources") when showing sub-pages. */
  back?: string;
  /** Section title: the module name, or the parent page when showing sub-pages. */
  title: string;
  pages: NavPage[];
  /** Extra lists under the pages, for Home: Starred and Recent. `empty` shows when a list has no pages. */
  groups?: { title: string; icon?: ReactNode; pages: NavPage[]; empty?: ReactNode }[];
}

export interface NavMenuProps {
  /** Main modules, top of the rail. The first (Home) is followed by a divider. */
  modules: NavModule[];
  /** Settings and Help: pinned to the bottom of the rail. */
  footerModules?: NavModule[];
  activeModule: string;
  onModuleChange?: (id: string) => void;
  /** Pages of the active module (or sub-pages of a page). */
  /** How the section panel changes: forward slides sub-pages in from the right, back from the left, swap fades (another module). */
  sectionMotion?: 'forward' | 'back' | 'swap' | 'none';
  section?: NavSection;
  activePage?: string;
  onPageChange?: (id: string) => void;
  onBack?: () => void;
  /** Collapsed: 72px rail only (logo mark, expand button, search icon, modules). */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Opens the "Find in menu" search. Pressing / also calls it. */
  onFind?: () => void;
  /** Every page with its parent trail. When set, "Find in menu" becomes a search box with results. */
  searchIndex?: MenuSearchItem[];
  onSearchSelect?: (id: string) => void;
  /** Collapsed only: shows the section panel as a flyout beside the rail. */
  flyout?: boolean;
  onFlyoutClose?: () => void;
  /** Starred page ids. Every page (not a page with sub-pages) has a star that shows on hover; starred ones stay amber. */
  starred?: string[];
  onStarToggle?: (id: string) => void;
  className?: string;
}

export interface MenuSearchItem {
  id: string;
  label: string;
  /** Parent labels, shown under the result: Human Resources › Payroll Management. */
  path: string[];
}

/**
 * The platform menu: logo and collapse button, "Find in menu", a module rail (icon + label, active
 * module in blue) and a white section panel listing the module's pages (active page in grey).
 */
export function NavMenu({
  modules, footerModules = [], activeModule, onModuleChange, section, sectionMotion = 'none', activePage, onPageChange, onBack, collapsed = false, onCollapsedChange, onFind,
  searchIndex, onSearchSelect, flyout = false, onFlyoutClose, starred = [], onStarToggle, className,
}: NavMenuProps) {
  const findRef = useRef<HTMLButtonElement>(null);
  // Collapsing and expanding ease the width in and out. While it moves, the menu clips its content
  // so the wider layout is revealed (or tucked away) by the edge instead of spilling over the page.
  const [resizing, setResizing] = useState(false);
  // The section column keeps its full width (menu − rail − padding, gap and border) so it never
  // reflows mid-animation.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    setResizing(true);
    const t = window.setTimeout(() => setResizing(false), 400);
    return () => window.clearTimeout(t);
  }, [collapsed]);
  const [finding, setFinding] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const findBox = useRef<HTMLDivElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const stopFind = useCallback(() => { setFinding(false); setQ(''); setHi(0); }, []);
  useDismiss(finding, findBox, stopFind);
  useDismiss(collapsed && flyout, flyRef, onFlyoutClose ?? (() => {}));
  const results = useMemo(() => {
    if (!searchIndex || !q.trim()) return [];
    const t = q.trim().toLowerCase();
    return searchIndex
      .filter((r) => r.label.toLowerCase().includes(t) || r.path.join(' ').toLowerCase().includes(t))
      .sort((a, b) => Number(!a.label.toLowerCase().startsWith(t)) - Number(!b.label.toLowerCase().startsWith(t)))
      .slice(0, 8);
  }, [searchIndex, q]);
  // Collapsed: the menu expands first so the search box and results have room.
  const startFind = useCallback(() => {
    onFind?.();
    if (!searchIndex) return;
    if (collapsed) onCollapsedChange?.(false);
    setFinding(true);
  }, [onFind, searchIndex, collapsed, onCollapsedChange]);
  const pick = (id: string) => { onSearchSelect?.(id); stopFind(); };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        findRef.current?.focus();
        startFind();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [startFind]);

  const railItem = (m: NavModule) => {
    const on = m.id === activeModule;
    return (
      <button
        key={m.id}
        type="button"
        title={m.label}
        aria-current={on ? 'page' : undefined}
        onClick={() => onModuleChange?.(m.id)}
        className={cx(
          'flex w-full flex-col items-center gap-0.5 rounded-lg px-0 py-1.5 text-2xs font-medium transition-colors duration-fast ease-out focus-visible:outline-hidden focus-visible:shadow-focus',
          on ? 'bg-brand-subtle font-semibold text-brand-ink' : 'text-fg-muted hover:bg-surface hover:text-fg',
        )}
      >
        <span className={cx('size-icon-md transition-transform duration-fast ease-spring', on ? 'scale-110 text-brand' : '')}>{m.icon}</span>
        <span className="w-full truncate tracking-tight">{m.label}</span>
      </button>
    );
  };

  const pageRow = (p: NavPage, group?: string) => {
    const on = p.id === activePage;
    const isStarred = starred.includes(p.id);
    const starrable = !!onStarToggle && !p.hasChildren;
    return (
      <div key={`${group ?? ''}${p.id}`} className="group/row relative">
        <button
          type="button"
          aria-current={on ? 'page' : undefined}
          onClick={() => onPageChange?.(p.id)}
          className={cx(
            'flex min-h-nav-row w-full min-w-0 items-center gap-1 rounded-lg py-1.5 pl-2 leading-[1.3] text-left text-table transition-colors duration-instant ease-out focus-visible:outline-hidden focus-visible:shadow-focus',
            on ? 'bg-surface-active font-semibold text-fg' : 'text-fg-secondary hover:bg-surface-hover hover:text-fg',
            // Starred rows keep room for their star; on other rows it floats over the end on hover.
            starrable && isStarred ? 'pr-7' : 'pr-2',
          )}
        >
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="line-clamp-2">{p.label}</span>
            {p.path && <span className="truncate text-2xs font-normal text-fg-muted">{p.path}</span>}
          </span>
          {p.hasChildren && <span className="size-icon-sm shrink-0 text-fg-faint"><ChevronRightIcon /></span>}
        </button>
        {starrable && (
          <button
            type="button"
            aria-label={isStarred ? `Unstar ${p.label}` : `Star ${p.label}`}
            aria-pressed={isStarred}
            title={isStarred ? 'Remove from Starred' : 'Add to Starred on Home'}
            onClick={() => onStarToggle?.(p.id)}
            className={cx(
              'absolute right-1 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md transition-[opacity,color] duration-fast ease-out focus-visible:opacity-100 focus-visible:outline-hidden focus-visible:shadow-focus',
              isStarred ? 'text-amber-fill hover:text-amber-ink' : 'bg-surface text-fg-faint opacity-0 shadow-xs hover:text-amber-ink group-hover/row:opacity-100 max-md:opacity-100 max-md:bg-transparent max-md:shadow-none',
            )}
          >
            <span key={String(isStarred)} className={cx('size-icon-sm', isStarred && 'animate-star')}><StarIcon fill={isStarred ? 'currentColor' : 'none'} /></span>
          </button>
        )}
      </div>
    );
  };

  const sectionPanel = (extra?: string) => section && (
          <div className={cx("flex min-h-0 min-w-0 flex-col overflow-y-auto overflow-x-hidden rounded-xl border border-line bg-surface px-1.5 py-2.5", extra)}>
            <div key={`${section.back ?? ''}/${section.title}`} className={cx('flex flex-col gap-px', { forward: 'animate-enter-from-right', back: 'animate-enter-from-left', swap: 'animate-fade-in', none: '' }[sectionMotion])}>
            {section.back && (
              <button type="button" onClick={onBack} className="flex items-center gap-1 px-1.5 pb-1 text-caption text-fg-muted hover:text-fg">
                <span className="size-icon-xs"><ChevronLeftIcon /></span>
                <span className="truncate">{section.back}</span>
              </button>
            )}
            <p className="px-1.5 pb-2 text-title font-heading leading-tight tracking-tight text-fg">{section.title}</p>
            {section.pages.map((p) => pageRow(p))}
            {section.groups?.map((g) => (
              <div key={g.title} className="mt-3 flex flex-col gap-px border-t border-line-subtle pt-3">
                <p className="flex items-center gap-1.5 px-2 pb-1 text-2xs font-semibold uppercase tracking-wide text-fg-muted">
                  {g.icon && <span className="size-icon-xs" aria-hidden>{g.icon}</span>}
                  {g.title}
                </p>
                {g.pages.length ? g.pages.map((p) => pageRow(p, g.title)) : g.empty}
              </div>
            ))}
            </div>
          </div>
          );

  return (
    <nav
      aria-label="Main menu"
      onTransitionEnd={(e) => { if (e.target === e.currentTarget && e.propertyName === 'width') setResizing(false); }}
      className={cx('relative flex h-full shrink-0 flex-col gap-2.5 border-r border-line bg-surface-page px-2 pb-2.5 pt-3.5 transition-[width] duration-base ease-in-out motion-reduce:transition-none', collapsed ? 'w-nav-collapsed' : 'w-nav', resizing && 'overflow-hidden', className)}
    >
      <div className={cx('flex items-center', collapsed ? 'flex-col gap-2.5' : 'justify-between pl-1.5 pr-0.5')}>
        <Logo key={collapsed ? 'mark' : 'full'} variant={collapsed ? 'mark' : 'full'} className="animate-fade-in" />
        <button
          type="button"
          onClick={() => onCollapsedChange?.(!collapsed)}
          aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
          title={collapsed ? 'Expand menu' : 'Collapse menu'}
          className="flex size-control-sm items-center justify-center rounded-lg text-fg-muted hover:bg-surface-panel hover:text-fg"
        >
          <span className="size-icon-md">{collapsed ? <PanelOpenIcon /> : <PanelCloseIcon />}</span>
        </button>
      </div>

      <div ref={findBox} className="relative">
        {finding ? (
          <div className="flex h-control items-center gap-2 rounded-lg border border-brand bg-surface px-2.5 shadow-focus">
            <span className="size-icon-sm shrink-0 text-fg-faint"><SearchIcon /></span>
            <input
              autoFocus
              value={q}
              onChange={(e) => { setQ(e.target.value); setHi(0); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(h + 1, results.length - 1)); }
                if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
                if (e.key === 'Enter' && results[hi]) pick(results[hi].id);
              }}
              placeholder="Find a page"
              aria-label="Find in menu"
              className="min-w-0 flex-1 bg-transparent text-base text-fg outline-hidden placeholder:text-fg-faint"
            />
          </div>
        ) : (
          <button
            ref={findRef}
            type="button"
            onClick={startFind}
            aria-label="Find in menu"
            className={cx(
              'flex h-control w-full items-center gap-2 rounded-lg border border-line bg-surface text-base text-fg-faint hover:border-line-strong focus-visible:outline-hidden focus-visible:shadow-focus',
              collapsed ? 'justify-center' : 'px-2.5',
            )}
          >
            <span className="size-icon-sm shrink-0"><SearchIcon /></span>
            {!collapsed && <span className="flex-1 text-left">Find in menu</span>}
            {!collapsed && <Kbd>/</Kbd>}
          </button>
        )}
        {finding && q.trim() && (
          <div role="listbox" aria-label="Menu results" className={cx('animate-pop absolute z-40 mt-1 w-popover rounded-lg border border-line bg-surface p-1 shadow-md', 'left-0 top-full')}>
            {results.length === 0 && <p className="px-2 py-2 text-sm text-fg-muted">No pages match "{q}"</p>}
            {results.map((r, i) => (
              <button
                key={r.id}
                type="button"
                role="option"
                aria-selected={i === hi}
                onMouseEnter={() => setHi(i)}
                onClick={() => pick(r.id)}
                className={cx('flex w-full flex-col items-start rounded-md px-2 py-1.5 text-left', i === hi ? 'bg-surface-hover' : '')}
              >
                <span className="text-base font-medium text-fg">{r.label}</span>
                {r.path.length > 0 && <span className="truncate text-caption text-fg-muted">{r.path.join(' › ')}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={cx('grid min-h-0 flex-1 gap-2', collapsed ? 'grid-cols-1' : 'grid-cols-[var(--wbiz-size-rail)_calc(var(--wbiz-size-nav)-var(--wbiz-size-rail)-25px)]')}>
        <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
          {modules.map((m, i) => (
            <div key={m.id}>
              {railItem(m)}
              {i === 0 && <hr className="mx-2.5 my-1 border-line" />}
            </div>
          ))}
          {footerModules.length > 0 && <div className="mt-auto flex flex-col gap-0.5 pt-2">{footerModules.map(railItem)}</div>}
        </div>

        {!collapsed && section && sectionPanel(resizing ? 'animate-fade-in' : undefined)}
      </div>
      {collapsed && flyout && section && (
        <div ref={flyRef} className="animate-pop absolute left-full top-0 z-40 ml-1 flex h-full w-[calc(var(--wbiz-size-nav)-var(--wbiz-size-rail))] py-2">
          {sectionPanel('w-full shadow-md')}
        </div>
      )}
    </nav>
  );
}
