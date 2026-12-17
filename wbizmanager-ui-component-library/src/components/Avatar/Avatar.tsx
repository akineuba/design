import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type AvatarColor = 'sky' | 'violet' | 'red' | 'green' | 'amber' | 'pink' | 'blue' | 'neutral';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
  /** Full name; initials and (if `color` is not set) the colour come from it. */
  name: string;
  /** Photo URL. Falls back to initials. */
  src?: string;
  /** Solid colour. Defaults to a stable colour picked from the name. `neutral` is for the signed-in user in the top bar. */
  color?: AvatarColor;
  /** xs 20px (dense lists), sm 24px (table rows), md 28px (lists, top bar), lg 40px (panels), xl 56px (detail page headers). */
  size?: AvatarSize;
  className?: string;
}

const palette: Exclude<AvatarColor, 'neutral'>[] = ['sky', 'violet', 'red', 'green', 'amber', 'pink', 'blue'];
const bg: Record<AvatarColor, string> = {
  sky: 'bg-avatar-sky',
  violet: 'bg-avatar-violet',
  red: 'bg-avatar-red',
  green: 'bg-avatar-green',
  amber: 'bg-avatar-amber',
  pink: 'bg-avatar-pink',
  blue: 'bg-avatar-blue',
  neutral: 'bg-fg-muted',
};
const sizes: Record<AvatarSize, string> = {
  xs: 'size-avatar-xs text-2xs',
  sm: 'size-avatar-sm text-2xs',
  md: 'size-avatar text-xs',
  lg: 'size-avatar-lg text-md',
  xl: 'size-avatar-xl text-xl',
};

export const initials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('');

/** Stable colour for a name, so the same person always gets the same avatar. */
export const avatarColor = (name: string): AvatarColor => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
};

/** Solid colour circle with white initials (or a photo). */
export function Avatar({ name, src, color, size = 'md', className }: AvatarProps) {
  return (
    <span
      role="img"
      aria-label={name}
      className={cx('inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-semibold text-fg-inverse', sizes[size], bg[color ?? avatarColor(name)], className)}
    >
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials(name)}
    </span>
  );
}

export interface AvatarLabelProps extends AvatarProps {
  /** Second line: role, email, employee ID. */
  meta?: ReactNode;
}

/** Avatar with a name and optional second line: table rows, lists, assignees. */
export function AvatarLabel({ name, meta, size = 'sm', className, ...avatar }: AvatarLabelProps) {
  return (
    <span className={cx('inline-flex min-w-0 items-center gap-2', className)}>
      <Avatar name={name} size={size} {...avatar} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-fg">{name}</span>
        {meta && <span className="block truncate text-caption text-fg-muted">{meta}</span>}
      </span>
    </span>
  );
}
