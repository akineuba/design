import { useEffect, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ChevronLeftIcon, ChevronRightIcon, PanelCloseIcon, PanelOpenIcon, SearchIcon } from '../../icons';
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
}

export interface NavSection {
  /** Back link to the parent level ("Human Resources") when showing sub-pages. */
  back?: string;
  /** Section title: the module name, or the parent page when showing sub-pages. */
  title: string;
  pages: NavPage[];
}

export interface NavMenuProps {
  /** Main modules, top of the rail. The first (Home) is followed by a divider. */
  modules: NavModule[];
  /** Settings and Help: pinned to the bottom of the rail. */
  footerModules?: NavModule[];
  activeModule: string;
  onModuleChange?: (id: string) => void;
  /** Pages of the active module (or sub-pages of a page). */
  section?: NavSection;
  activePage?: string;
  onPageChange?: (id: string) => void;
  onBack?: () => void;
  /** Collapsed: 72px rail only (logo mark, expand button, search icon, modules). */
  collapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Opens the "Find in menu" search. Pressing / also calls it. */
  onFind?: () => void;
  className?: string;
}

/**
 * The platform menu: logo and collapse button, "Find in menu", a module rail (icon + label, active
 * module in blue) and a white section panel listing the module's pages (active page in grey).
 */
export function NavMenu({
  modules, footerModules = [], activeModule, onModuleChange, section, activePage, onPageChange, onBack, collapsed = false, onCollapsedChange, onFind, className,
}: NavMenuProps) {
  const findRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(t.tagName) && !t.isContentEditable) {
        e.preventDefault();
        findRef.current?.focus();
        onFind?.();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onFind]);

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
          'flex w-full flex-col items-center gap-0.5 rounded-lg px-0.5 py-1.5 text-2xs font-medium transition-colors focus-visible:outline-hidden focus-visible:shadow-focus',
          on ? 'bg-brand-subtle font-semibold text-brand-ink' : 'text-fg-muted hover:bg-surface hover:text-fg',
        )}
      >
        <span className={cx('size-icon-md', on ? 'text-brand' : '')}>{m.icon}</span>
        <span className="w-full truncate">{m.label}</span>
      </button>
    );
  };

  return (
    <nav aria-label="Main menu" className={cx('flex h-full shrink-0 flex-col gap-2.5 border-r border-line bg-surface-page px-2 pb-2.5 pt-3.5', collapsed ? 'w-nav-collapsed' : 'w-nav', className)}>
      <div className={cx('flex items-center', collapsed ? 'flex-col gap-2.5' : 'justify-between pl-1.5 pr-0.5')}>
        <Logo variant={collapsed ? 'mark' : 'full'} />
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

      <button
        ref={findRef}
        type="button"
        onClick={onFind}
        aria-label="Find in menu"
        className={cx(
          'flex h-control items-center gap-2 rounded-lg border border-line bg-surface text-base text-fg-faint hover:border-line-strong focus-visible:outline-hidden focus-visible:shadow-focus',
          collapsed ? 'justify-center' : 'px-2.5',
        )}
      >
        <span className="size-icon-sm shrink-0"><SearchIcon /></span>
        {!collapsed && <span className="flex-1 text-left">Find in menu</span>}
        {!collapsed && <Kbd>/</Kbd>}
      </button>

      <div className={cx('grid min-h-0 flex-1 gap-2', collapsed ? 'grid-cols-1' : 'grid-cols-[var(--wbiz-size-rail)_1fr]')}>
        <div className="flex min-h-0 flex-col gap-0.5 overflow-y-auto">
          {modules.map((m, i) => (
            <div key={m.id}>
              {railItem(m)}
              {i === 0 && <hr className="mx-2.5 my-1 border-line" />}
            </div>
          ))}
          {footerModules.length > 0 && <div className="mt-auto flex flex-col gap-0.5 pt-2">{footerModules.map(railItem)}</div>}
        </div>

        {!collapsed && section && (
          <div className="flex min-h-0 min-w-0 flex-col gap-px overflow-y-auto rounded-xl border border-line bg-surface px-1.5 py-2.5">
            {section.back && (
              <button type="button" onClick={onBack} className="flex items-center gap-1 px-1.5 pb-1 text-caption text-fg-muted hover:text-fg">
                <span className="size-icon-xs"><ChevronLeftIcon /></span>
                <span className="truncate">{section.back}</span>
              </button>
            )}
            <p className="px-1.5 pb-2 text-title font-heading leading-tight tracking-tight text-fg">{section.title}</p>
            {section.pages.map((p) => {
              const on = p.id === activePage;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-current={on ? 'page' : undefined}
                  onClick={() => onPageChange?.(p.id)}
                  className={cx(
                    'flex h-nav-row min-w-0 items-center gap-1 rounded-lg px-2 text-left text-table transition-colors focus-visible:outline-hidden focus-visible:shadow-focus',
                    on ? 'bg-surface-active font-semibold text-fg' : 'text-fg-secondary hover:bg-surface-hover hover:text-fg',
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{p.label}</span>
                  {p.hasChildren && <span className="size-icon-sm shrink-0 text-fg-faint"><ChevronRightIcon /></span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </nav>
  );
}
