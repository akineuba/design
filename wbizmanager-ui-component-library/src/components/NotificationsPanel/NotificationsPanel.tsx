import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CheckAllIcon } from '../../icons';
import { Tabs } from '../Tabs/Tabs';
import { EmptyState } from '../EmptyState/EmptyState';
import { BellIcon } from '../../icons';

export interface NotificationItem {
  id: string;
  /** Avatar of the person, or an IconBadge for system events. */
  leading: ReactNode;
  /** Sentence with the actor and object in bold. */
  text: ReactNode;
  /** "5m ago", "Yesterday". */
  time: string;
  /** Module tag: "Payroll", "Leave". */
  module?: string;
  unread?: boolean;
  /** Inline actions for requests (Approve / Decline). */
  actions?: ReactNode;
}

export interface NotificationsPanelProps {
  items: NotificationItem[];
  onMarkAllRead?: () => void;
  onOpen?: (id: string) => void;
  onViewAll?: () => void;
  className?: string;
}

/** Dropdown from the top-bar bell: All / Unread tabs, newest first, unread rows tinted blue. */
export function NotificationsPanel({ items, onMarkAllRead, onOpen, onViewAll, className }: NotificationsPanelProps) {
  const [tab, setTab] = useState('all');
  const unread = items.filter((i) => i.unread).length;
  const shown = tab === 'unread' ? items.filter((i) => i.unread) : items;
  return (
    <div role="dialog" aria-label="Notifications" className={cx('animate-pop flex w-notifications flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-md', className)}>
      <div className="flex items-center justify-between px-3.5 pt-3">
        <h2 className="text-md font-semibold text-fg">Notifications</h2>
        <button type="button" onClick={onMarkAllRead} disabled={!unread} className="inline-flex items-center gap-1 text-sm font-medium text-brand disabled:text-fg-disabled">
          <span className="size-icon-sm"><CheckAllIcon /></span>
          Mark all as read
        </button>
      </div>
      <Tabs items={[{ id: 'all', label: 'All' }, { id: 'unread', label: `Unread (${unread})` }]} value={tab} onChange={setTab} />
      <div className="max-h-list overflow-y-auto">
        {shown.length === 0 && <EmptyState icon={<BellIcon />} title="You're all caught up" description="New notifications will show here." />}
        {shown.map((n) => (
          <div key={n.id} className={cx('flex gap-2.5 border-b border-line-subtle px-3.5 py-2.5 last:border-b-0', n.unread && 'bg-brand-soft')}>
            {n.leading}
            <button type="button" onClick={() => onOpen?.(n.id)} className="min-w-0 flex-1 text-left">
              <p className="text-table text-fg-secondary [&_b]:font-semibold [&_b]:text-fg">{n.text}</p>
              <p className="mt-0.5 text-caption text-fg-faint">{[n.module, n.time].filter(Boolean).join(' · ')}</p>
              {n.actions && <div className="mt-2 flex gap-2" onClick={(e) => e.stopPropagation()}>{n.actions}</div>}
            </button>
            {n.unread && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" aria-label="Unread" />}
          </div>
        ))}
      </div>
      {onViewAll && (
        <button type="button" onClick={onViewAll} className="border-t border-line py-2.5 text-sm font-medium text-brand hover:bg-surface-hover">
          View all notifications
        </button>
      )}
    </div>
  );
}
