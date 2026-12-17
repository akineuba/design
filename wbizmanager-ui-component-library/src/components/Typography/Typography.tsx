import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

/**
 * The named text styles. Every piece of text in the product is one of these; components already
 * use them, so reach for `Text` / `Heading` only for text you place yourself.
 */
export const textStyles = {
  /** 28 / heading. One hero figure in a HighlightCard. */
  display: 'text-2xl font-heading tracking-tight tabular-nums text-fg',
  /** 22 / heading. PageHeader and DetailHeader titles. One per page. */
  'page-title': 'text-xl font-heading tracking-tight text-fg',
  /** 22 / heading, tabular. StatCard values. */
  figure: 'text-xl font-heading tracking-tight tabular-nums text-fg',
  /** 17 / semibold, tabular. SummaryStrip and PanelTiles values. */
  'figure-sm': 'text-strip font-semibold tracking-tight tabular-nums text-fg',
  /** 15 / semibold. SidePanel, Modal and ConfirmDialog titles. */
  'panel-title': 'text-lg font-semibold text-fg',
  /** 14 / semibold. A heading inside page content that isn't a card (a settings group). */
  'section-title': 'text-md font-semibold text-fg',
  /** 13.5 / semibold. Card titles, Accordion card titles, list item names. */
  'card-title': 'text-title font-semibold text-fg',
  /** 13 / regular. Default body text, form values, descriptions. */
  body: 'text-base text-fg-secondary',
  /** 13 / medium. Emphasis inside body text, record names in lists. */
  'body-strong': 'text-base font-medium text-fg',
  /** 12.5 / regular. Table cells. */
  table: 'text-table text-fg-secondary',
  /** 12 / medium. Field labels, small buttons, chip text. */
  label: 'text-sm font-medium text-fg-secondary',
  /** 11.5 / regular. Captions, meta lines, hints, timestamps. */
  caption: 'text-caption text-fg-muted',
  /** 11.5 / semibold, uppercase. Section labels inside panels and menus ("SUMMARY"). */
  overline: 'text-caption font-semibold uppercase tracking-wide text-fg-muted',
  /** 10 / medium. Rail labels, calendar weekdays, tiny badges. */
  micro: 'text-2xs font-medium text-fg-muted',
} as const;

export type TextVariant = keyof typeof textStyles;

const tones = {
  default: '',
  strong: 'text-fg',
  secondary: 'text-fg-secondary',
  muted: 'text-fg-muted',
  faint: 'text-fg-faint',
  brand: 'text-brand',
  danger: 'text-danger',
  success: 'text-green-ink',
  warning: 'text-amber-ink',
} as const;

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  /** Overrides the style's colour. Use sparingly: success/danger for amounts and changes only. */
  tone?: keyof typeof tones;
  /** Element to render. Defaults to p (span for inline styles). */
  as?: ElementType;
  /** Tabular figures, for numbers that line up. */
  numeric?: boolean;
  truncate?: boolean;
  children: ReactNode;
}

/** Drops the style's own colour so a tone can replace it (cx doesn't merge conflicting classes). */
const stripColour = (c: string) => c.split(' ').filter((k) => !k.startsWith('text-fg')).join(' ');

const inline: TextVariant[] = ['label', 'caption', 'micro', 'body-strong', 'figure', 'figure-sm', 'display'];

export function Text({ variant = 'body', tone = 'default', as, numeric, truncate, className, children, ...rest }: TextProps) {
  const Tag = as ?? (inline.includes(variant) ? 'span' : 'p');
  return (
    <Tag className={cx(tone === 'default' ? textStyles[variant] : stripColour(textStyles[variant]), tone !== 'default' && tones[tone], numeric && 'tabular-nums', truncate && 'truncate', className)} {...rest}>
      {children}
    </Tag>
  );
}

export interface HeadingProps extends Omit<TextProps, 'variant' | 'as'> {
  /** 1: page title. 2: panel title. 3: section title. 4: card title. */
  level?: 1 | 2 | 3 | 4;
}

const byLevel: Record<number, TextVariant> = { 1: 'page-title', 2: 'panel-title', 3: 'section-title', 4: 'card-title' };

/** A heading with the right element and style for its level, so the outline and the look agree. */
export function Heading({ level = 3, ...rest }: HeadingProps) {
  return <Text as={`h${level}`} variant={byLevel[level]} {...rest} />;
}
