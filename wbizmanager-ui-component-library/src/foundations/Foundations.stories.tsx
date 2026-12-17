import type { Meta, StoryObj } from '@storybook/react';
import tokens from '../../tokens/tokens.json';
import * as Icons from '../icons';

type Leaf = { value: string; dark?: string; note?: string; lineHeight?: string };
type Group = { [key: string]: Leaf | Group | string };

const isLeaf = (x: unknown): x is Leaf => typeof x === 'object' && x !== null && 'value' in x;
const varName = (path: string[]) => `--wbiz-${path.filter((p) => p !== 'DEFAULT').map((p) => p.replace('.', '_')).join('-')}`;

function flatten(group: Group, prefix: string[], rows: { path: string[]; leaf: Leaf }[] = []) {
  for (const [k, v] of Object.entries(group)) {
    if (k.startsWith('$')) continue;
    if (isLeaf(v)) rows.push({ path: [...prefix, k], leaf: v });
    else if (typeof v === 'object') flatten(v as Group, [...prefix, k], rows);
  }
  return rows;
}

const meta = { title: 'Foundations', parameters: { layout: 'padded' } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const groups = ['brand', 'fg', 'surface', 'line', 'danger', 'green', 'amber', 'rose', 'violet', 'sky', 'grey', 'avatar', 'chart', 'overlay'];

export const Colors: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      {groups.map((g) => (
        <section key={g}>
          <h3 className="mb-2 text-title font-semibold capitalize text-fg">{g}</h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(var(--wbiz-size-popover),1fr))] gap-2">
            {flatten((tokens.color as unknown as Group)[g] as Group, ['color', g]).map(({ path, leaf }) => (
              <div key={path.join('.')} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5">
                <span className="size-control-lg shrink-0 rounded-md border border-line" style={{ background: `var(${varName(path)})` }} />
                <span className="min-w-0">
                  <code className="block text-sm font-semibold text-fg">{path.slice(1).filter((p) => p !== 'DEFAULT').join('-')}</code>
                  <code className="block truncate text-2xs text-fg-muted">{leaf.value} · dark {leaf.dark ?? leaf.value}</code>
                  {leaf.note && <span className="block text-caption text-fg-muted">{leaf.note}</span>}
                </span>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  ),
};

export const Typography: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      {Object.entries(tokens.fontSize as Record<string, Leaf>).map(([k, leaf]) => (
        <div key={k} className="flex items-baseline gap-4 border-b border-line-subtle pb-2">
          <code className="w-24 shrink-0 text-sm text-fg-muted">text-{k}</code>
          <code className="w-24 shrink-0 text-sm text-fg-faint">{leaf.value} / {leaf.lineHeight}</code>
          <span className="text-fg" style={{ fontSize: `var(${varName(['fontSize', k])})`, lineHeight: `var(${varName(['lineHeight', k])})` }}>Net pay for October ₦15,240,000</span>
        </div>
      ))}
    </div>
  ),
};

export const SpacingAndRadius: Story = {
  name: 'Spacing & radius',
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        {Object.entries(tokens.space as Record<string, Leaf>).map(([k, leaf]) => (
          <div key={k} className="flex items-center gap-3">
            <code className="w-16 text-sm text-fg-muted">{k}</code>
            <span className="h-3 rounded-sm bg-brand" style={{ width: leaf.value }} />
            <code className="text-sm text-fg-faint">{leaf.value}</code>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {Object.entries(tokens.radius as Record<string, Leaf>).map(([k, leaf]) => (
          <div key={k} className="flex flex-col items-center gap-1">
            <span className="size-avatar-xl border border-line-strong bg-surface-panel" style={{ borderRadius: leaf.value }} />
            <code className="text-sm text-fg-muted">rounded-{k}</code>
          </div>
        ))}
      </div>
    </div>
  ),
};

export const IconSet: Story = {
  name: 'Icons',
  render: () => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(var(--wbiz-size-col-sm),1fr))] gap-2">
      {Object.entries(Icons).filter(([n]) => n.endsWith('Icon')).map(([n, I]) => {
        const Icon = I as (p: object) => JSX.Element;
        return (
          <div key={n} className="flex flex-col items-center gap-1.5 rounded-lg border border-line bg-surface p-2.5 text-fg-secondary">
            <span className="size-icon-lg"><Icon /></span>
            <code className="w-full truncate text-center text-2xs text-fg-muted">{n.replace(/Icon$/, '')}</code>
          </div>
        );
      })}
    </div>
  ),
};
