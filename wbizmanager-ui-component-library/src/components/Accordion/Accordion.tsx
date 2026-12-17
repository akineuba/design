import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ChevronDownIcon } from '../../icons';

type Variant = 'section' | 'card';
const Ctx = createContext<{ open: string[]; toggle: (v: string) => void; variant: Variant } | null>(null);

export interface AccordionProps {
  children: ReactNode;
  /** Sections open on first render. */
  defaultOpen?: string[];
  /** single: opening one closes the others. */
  type?: 'single' | 'multiple';
  /**
   * section: form sections inside a SidePanel (divider between sections, no boxes).
   * card: collapsible cards on a page (settings, long create pages).
   */
  variant?: Variant;
  className?: string;
}

/** Collapsible sections for long forms: Primary contact, Company details, Billing address… */
export function Accordion({ children, defaultOpen = [], type = 'multiple', variant = 'section', className }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const toggle = (v: string) =>
    setOpen((o) => (o.includes(v) ? o.filter((x) => x !== v) : type === 'single' ? [v] : [...o, v]));
  return (
    <Ctx.Provider value={{ open, toggle, variant }}>
      <div className={cx('flex flex-col', variant === 'section' ? 'divide-y divide-line-subtle' : 'gap-3', className)}>{children}</div>
    </Ctx.Provider>
  );
}

export interface AccordionItemProps {
  value: string;
  title: ReactNode;
  /** Short line under the title, or a count ("3 of 5 filled"). */
  description?: ReactNode;
  /** Right of the title, before the chevron: a StatusPill, "Required". */
  aside?: ReactNode;
  /** Marks a section with an error so it can be found when collapsed. */
  error?: boolean;
  children: ReactNode;
}

export function AccordionItem({ value, title, description, aside, error, children }: AccordionItemProps) {
  const ctx = useContext(Ctx);
  const id = useId();
  const body = useRef<HTMLDivElement>(null);
  const isOpen = !!ctx?.open.includes(value);
  useEffect(() => { body.current?.toggleAttribute('inert', !isOpen); }, [isOpen]);
  if (!ctx) throw new Error('AccordionItem must be inside an Accordion');
  const open = ctx.open.includes(value);
  const card = ctx.variant === 'card';
  return (
    <section className={cx(card ? 'rounded-xl border border-line bg-surface' : '')}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => ctx.toggle(value)}
          className={cx('flex w-full items-center gap-2 text-left focus-visible:outline-hidden focus-visible:shadow-focus', card ? 'rounded-xl px-3.5 py-3' : 'rounded-md py-3')}
        >
          <span className="min-w-0 flex-1">
            <span className={cx('flex items-center gap-1.5 font-semibold', card ? 'text-title text-fg' : 'text-base text-fg')}>
              {title}
              {error && <span className="size-dot rounded-full bg-danger-dot" aria-label="Has errors" />}
            </span>
            {description && <span className="mt-0.5 block text-caption font-normal text-fg-muted">{description}</span>}
          </span>
          {aside}
          <span className={cx('size-icon shrink-0 text-fg-muted transition-transform duration-base ease-out', open && 'rotate-180')}><ChevronDownIcon /></span>
        </button>
      </h3>
      {/* Height animates open and closed; closed content is inert so it can't be tabbed into. */}
      <div ref={body} id={id} aria-hidden={!open} className={cx('grid transition-[grid-template-rows,opacity] duration-base ease-out', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
        <div className="min-h-0 overflow-hidden">
          <div className={cx('flex flex-col gap-3', card ? 'border-t border-line-subtle px-3.5 py-3.5' : 'pb-4 pt-0.5')}>{children}</div>
        </div>
      </div>
    </section>
  );
}
