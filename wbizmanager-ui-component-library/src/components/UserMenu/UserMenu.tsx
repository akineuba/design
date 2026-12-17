import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { LogOutIcon } from '../../icons';
import { Avatar } from '../Avatar/Avatar';

export interface UserMenuItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
}

export interface UserMenuProps {
  name: string;
  email: string;
  role?: string;
  /** Company / workspace line. */
  company?: string;
  items: UserMenuItem[];
  onLogOut?: () => void;
  className?: string;
}

/** Dropdown from the top-bar avatar: who is signed in, account links, then Log out in red. */
export function UserMenu({ name, email, role, company, items, onLogOut, className }: UserMenuProps) {
  return (
    <div role="menu" className={cx('animate-pop w-user-menu rounded-xl border border-line bg-surface p-1.5 shadow-md', className)}>
      <div className="flex items-center gap-2.5 px-2 pb-2.5 pt-1.5">
        <Avatar name={name} color="neutral" size="lg" />
        <div className="min-w-0">
          <p className="truncate text-base font-semibold text-fg">{name}</p>
          <p className="truncate text-caption text-fg-muted">{email}</p>
          {(role || company) && <p className="truncate text-caption text-fg-faint">{[role, company].filter(Boolean).join(' · ')}</p>}
        </div>
      </div>
      <div className="border-t border-line-subtle pt-1">
        {items.map((it) => (
          <button key={it.label} type="button" role="menuitem" onClick={it.onSelect} className="flex h-control w-full items-center gap-2.5 rounded-lg px-2 text-left text-base text-fg-secondary hover:bg-surface-hover hover:text-fg">
            {it.icon && <span className="size-icon text-fg-muted">{it.icon}</span>}
            {it.label}
          </button>
        ))}
      </div>
      <div className="mt-1 border-t border-line-subtle pt-1">
        <button type="button" role="menuitem" onClick={onLogOut} className="flex h-control w-full items-center gap-2.5 rounded-lg px-2 text-left text-base font-medium text-danger hover:bg-danger-subtle">
          <span className="size-icon"><LogOutIcon /></span>
          Log out
        </button>
      </div>
    </div>
  );
}
