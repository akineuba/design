import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface TabItem {
  id: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange?: (id: string) => void;
  /**
   * table: inside a TableCard, above the toolbar, to filter the records by a fixed subset (All / Draft / Paid).
   * page: full-width bar under a DetailHeader, to switch between views of one record.
   */
  variant?: 'table' | 'page';
  /** Right-side content on the same line (page variant only), e.g. a "Last updated" note. */
  trailing?: ReactNode;
  'aria-label'?: string;
  className?: string;
}

/** Plain text tabs: active = blue text and a 2px blue underline that slides between tabs, inactive = muted. No pills, no counts. */
export function Tabs({ items, value, onChange, variant = 'table', trailing, className, ...aria }: TabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const [bar, setBar] = useState<{ x: number; w: number; ready: boolean } | null>(null);
  const activeIndex = items.findIndex((t) => t.id === value);
  // Measure the active tab so the underline can slide to it (and follow resizes).
  useLayoutEffect(() => {
    const measure = () => {
      const el = refs.current[activeIndex];
      if (!el) return setBar(null);
      setBar((b) => (b && b.x === el.offsetLeft && b.w === el.offsetWidth ? b : { x: el.offsetLeft, w: el.offsetWidth, ready: !!b }));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' && list.current ? new ResizeObserver(measure) : null;
    if (ro && list.current) ro.observe(list.current);
    return () => ro?.disconnect();
  }, [activeIndex, items.length]);
  const enabled = items.filter((t) => !t.disabled);
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = enabled.findIndex((t) => t.id === value);
    const next = enabled[(i + (e.key === 'ArrowRight' ? 1 : enabled.length - 1)) % enabled.length];
    onChange?.(next.id);
    refs.current[items.indexOf(next)]?.focus();
  };
  return (
    <div className={cx('flex items-end justify-between gap-4 border-b border-line', variant === 'table' ? 'px-3.5' : '', className)}>
      <div ref={list} role="tablist" aria-label={aria['aria-label']} className="relative -mb-px flex gap-5 overflow-x-auto" onKeyDown={onKey}>
        {items.map((t, i) => {
          const active = t.id === value;
          return (
            <button
              key={t.id}
              ref={(el) => { refs.current[i] = el; }}
              role="tab"
              data-tab={t.id}
              type="button"
              aria-selected={active}
              tabIndex={active ? 0 : -1}
              disabled={t.disabled}
              onClick={() => onChange?.(t.id)}
              className={cx(
                'whitespace-nowrap border-b-2 border-transparent pb-2.5 text-base transition-colors duration-fast ease-out focus-visible:outline-hidden focus-visible:text-fg',
                variant === 'table' ? 'pt-3' : 'pt-1',
                active ? 'font-medium text-brand' : 'text-fg-muted hover:text-fg',
                t.disabled && 'cursor-not-allowed text-fg-disabled hover:text-fg-disabled',
              )}
            >
              {t.label}
            </button>
          );
        })}
        {bar && (
          <span
            aria-hidden
            className={cx('pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-brand', bar.ready && 'transition-[transform,width] duration-base ease-spring')}
            style={{ width: bar.w, transform: `translateX(${bar.x}px)` }}
          />
        )}
      </div>
      {trailing && <div className="pb-2 text-sm text-fg-muted">{trailing}</div>}
    </div>
  );
}

/** Tabs for a record page: full width, on the page background, under the DetailHeader. */
export function PageTabs(props: Omit<TabsProps, 'variant'>) {
  return <Tabs {...props} variant="page" />;
}
