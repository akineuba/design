import type { InputHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { SearchIcon } from '../../icons';
import { Kbd } from '../Kbd/Kbd';

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Shortcut hint on the right ("/", "⌘K"). */
  shortcut?: string;
  /** toolbar: 30px, 220px wide (table toolbars). bar: 30px, 260px, panel fill (top bar). menu: full width, in the NavMenu. */
  variant?: 'toolbar' | 'bar' | 'menu';
  className?: string;
}

/** Search box with a leading icon. */
export function SearchInput({ shortcut, variant = 'toolbar', placeholder = 'Search', className, ...rest }: SearchInputProps) {
  return (
    <label
      className={cx(
        'flex h-search items-center gap-2 rounded-lg border px-2.5 text-base transition-colors focus-within:border-brand focus-within:shadow-focus',
        variant === 'toolbar' && 'w-toolbar-search border-line bg-surface',
        variant === 'bar' && 'w-search-bar border-transparent bg-surface-panel',
        variant === 'menu' && 'w-full border-line bg-surface',
        className,
      )}
    >
      <span className="size-icon-sm shrink-0 text-fg-faint"><SearchIcon /></span>
      <input type="search" placeholder={placeholder} aria-label={placeholder} className="h-full min-w-0 flex-1 bg-transparent text-fg outline-hidden placeholder:text-fg-faint [&::-webkit-search-cancel-button]:hidden" {...rest} />
      {shortcut && <Kbd>{shortcut}</Kbd>}
    </label>
  );
}
