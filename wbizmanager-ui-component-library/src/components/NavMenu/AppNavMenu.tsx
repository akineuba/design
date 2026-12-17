import { useMemo, useState } from 'react';
import { HistoryIcon, StarIcon } from '../../icons';
import { NavMenu, type NavModule, type NavSection } from './NavMenu';
import { findNode, flattenMenu, type MenuNode } from '../../navigation/menu';

export interface AppNavMenuProps {
  /** Main modules with their pages and sub-pages. */
  menu: MenuNode[];
  /** Settings and Help. */
  footerMenu?: MenuNode[];
  /** The current page id ("human-resources/payroll-management/payroll-runs"). Opens its module and parent. */
  page: string;
  /** Called with the page id when a page (leaf) is chosen from the menu or from Find in menu. */
  onNavigate?: (id: string) => void;
  collapsed?: boolean;
  /** Starting state when `collapsed` isn't controlled. */
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Starred page ids (listed on Home). Controlled when `onStarredChange` is passed. */
  starred?: string[];
  defaultStarred?: string[];
  onStarredChange?: (ids: string[]) => void;
  /** Recently opened pages to start with, newest first. Opening a page adds it to the top (4 kept). */
  defaultRecent?: string[];
  className?: string;
}

const HOME = 'home';
/** "Human Resources" → "HR" for module labels in a page's path. */
const findShort = (nodes: MenuNode[], label: string) => nodes.find((n) => n.label === label)?.shortLabel;

const toModule = (n: MenuNode): NavModule => ({ id: n.id, label: n.shortLabel ?? n.label, icon: n.icon });
/** "hr/payroll-management/payroll-runs" → ["hr", "hr/payroll-management"] (the levels above the page). */
const ancestors = (id: string) => id.split('/').slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join('/'));

/**
 * NavMenu wired to the menu tree: picking a module shows its pages, a page with sub-pages opens them
 * in the section panel (with a back link), Find in menu searches every page, and in the collapsed
 * menu the section opens as a flyout.
 */
export function AppNavMenu({ menu, footerMenu = [], page, onNavigate, collapsed: ctl, defaultCollapsed = false, onCollapsedChange, starred: starredCtl, defaultStarred = [], onStarredChange, defaultRecent = [], className }: AppNavMenuProps) {
  const all = useMemo(() => [...menu, ...footerMenu], [menu, footerMenu]);
  const index = useMemo(() => flattenMenu(all).map((r) => ({ ...r, path: r.path })), [all]);
  const [current, setCurrent] = useState(page);
  const [trail, setTrail] = useState<string[]>(() => ancestors(page));
  const [inner, setInner] = useState(defaultCollapsed);
  const [flyout, setFlyout] = useState(false);
  const [motion, setMotion] = useState<'forward' | 'back' | 'swap' | 'none'>('none');
  const collapsed = ctl ?? inner;
  const [innerStarred, setInnerStarred] = useState(defaultStarred);
  const starred = starredCtl ?? innerStarred;
  const toggleStar = (id: string) => {
    const next = starred.includes(id) ? starred.filter((s) => s !== id) : [...starred, id];
    setInnerStarred(next);
    onStarredChange?.(next);
  };
  const [recent, setRecent] = useState(defaultRecent);
  // Follow the page when the app moves on its own (a link or button inside the page, not the menu).
  const [shown, setShown] = useState(page);
  if (page !== shown) {
    setShown(page);
    if (page !== current) {
      setCurrent(page);
      setTrail(ancestors(page));
      setRecent((r) => [page, ...r.filter((x) => x !== page)].slice(0, 4));
    }
  }
  const pathOf = (id: string) => {
    const hit = index.find((r) => r.id === id);
    return hit ? hit.path.map((p) => findShort(all, p) ?? p).join(' › ') : undefined;
  };
  const asPages = (ids: string[]) => ids.flatMap((id) => {
    const n = findNode(all, id);
    return n && !n.children ? [{ id, label: n.label, path: pathOf(id) }] : [];
  });
  const setCollapsed = (c: boolean) => { setInner(c); setFlyout(false); onCollapsedChange?.(c); };

  const moduleId = trail[0] ?? current.split('/')[0];
  const levelId = trail[trail.length - 1] ?? moduleId;
  const level = findNode(all, levelId);
  const parent = trail.length > 1 ? findNode(all, trail[trail.length - 2]) : undefined;
  const recentPages = asPages(recent.filter((r) => !r.startsWith(`${HOME}/`) && !starred.includes(r)));
  const section: NavSection | undefined = level?.children && {
    back: parent?.label,
    title: level.label,
    pages: level.children.map((c) => ({ id: c.id, label: c.label, hasChildren: !!c.children })),
    // Home also lists starred and recent pages from anywhere in the menu.
    groups: levelId === HOME ? [
      {
        title: 'Starred', icon: <StarIcon />, pages: asPages(starred),
        empty: <p className="mx-1 rounded-lg border border-dashed border-line px-2.5 py-2.5 text-caption text-fg-muted">Hover a page in any module and click its star to keep it here.</p>,
      },
      ...(recentPages.length ? [{ title: 'Recent', icon: <HistoryIcon />, pages: recentPages }] : []),
    ] : undefined,
  };

  const go = (id: string) => {
    setCurrent(id);
    setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, 4));
    setTrail(ancestors(id));
    setFlyout(false);
    onNavigate?.(id);
  };

  return (
    <NavMenu
      className={className}
      modules={menu.map(toModule)}
      footerModules={footerMenu.map(toModule)}
      activeModule={moduleId}
      onModuleChange={(id) => {
        const m = findNode(all, id);
        if (!m?.children) return go(id);
        if (id !== moduleId) setMotion('swap');
        setTrail([id]);
        if (collapsed) setFlyout(true);
      }}
      section={section}
      sectionMotion={motion}
      activePage={current}
      onPageChange={(id) => {
        const n = findNode(all, id);
        if (n?.children) { setMotion('forward'); setTrail((t) => [...t, id]); }
        else go(id);
      }}
      onBack={() => { setMotion('back'); setTrail((t) => t.slice(0, -1)); }}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      flyout={flyout}
      onFlyoutClose={() => setFlyout(false)}
      searchIndex={index}
      starred={starred}
      onStarToggle={toggleStar}
      onSearchSelect={go}
    />
  );
}
