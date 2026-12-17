import { useMemo, useState } from 'react';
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
  className?: string;
}

const toModule = (n: MenuNode): NavModule => ({ id: n.id, label: n.shortLabel ?? n.label, icon: n.icon });
/** "hr/payroll-management/payroll-runs" → ["hr", "hr/payroll-management"] (the levels above the page). */
const ancestors = (id: string) => id.split('/').slice(0, -1).map((_, i, a) => a.slice(0, i + 1).join('/'));

/**
 * NavMenu wired to the menu tree: picking a module shows its pages, a page with sub-pages opens them
 * in the section panel (with a back link), Find in menu searches every page, and in the collapsed
 * menu the section opens as a flyout.
 */
export function AppNavMenu({ menu, footerMenu = [], page, onNavigate, collapsed: ctl, defaultCollapsed = false, onCollapsedChange, className }: AppNavMenuProps) {
  const all = useMemo(() => [...menu, ...footerMenu], [menu, footerMenu]);
  const index = useMemo(() => flattenMenu(all).map((r) => ({ ...r, path: r.path })), [all]);
  const [current, setCurrent] = useState(page);
  const [trail, setTrail] = useState<string[]>(() => ancestors(page));
  const [inner, setInner] = useState(defaultCollapsed);
  const [flyout, setFlyout] = useState(false);
  const [motion, setMotion] = useState<'forward' | 'back' | 'swap' | 'none'>('none');
  const collapsed = ctl ?? inner;
  const setCollapsed = (c: boolean) => { setInner(c); setFlyout(false); onCollapsedChange?.(c); };

  const moduleId = trail[0] ?? current.split('/')[0];
  const levelId = trail[trail.length - 1] ?? moduleId;
  const level = findNode(all, levelId);
  const parent = trail.length > 1 ? findNode(all, trail[trail.length - 2]) : undefined;
  const section: NavSection | undefined = level?.children && {
    back: parent?.label,
    title: level.label,
    pages: level.children.map((c) => ({ id: c.id, label: c.label, hasChildren: !!c.children })),
  };

  const go = (id: string) => {
    setCurrent(id);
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
      onSearchSelect={go}
    />
  );
}
