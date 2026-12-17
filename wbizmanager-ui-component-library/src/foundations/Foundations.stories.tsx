import { Text, textStyles, type TextVariant } from '../components/Typography/Typography';
import type { Meta, StoryObj } from '@storybook/react';
import tokens from '../../tokens/tokens.json';
import * as Icons from '../icons';
import { MotionTokens, MotionInteractions, MotionEntrance } from './MotionDemo';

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
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-1">
        <h2 className="text-md font-semibold text-fg">Text styles</h2>
        <p className="mb-2 text-base text-fg-muted">Inter throughout. Every piece of text is one of these named styles; use them through components, or <code>Text</code> / <code>Heading</code> for text you place yourself. Never set a size or weight by hand.</p>
        {(Object.keys(textStyles) as TextVariant[]).map((v) => (
          <div key={v} className="grid grid-cols-[140px_1fr_320px] items-baseline gap-4 border-b border-line-subtle py-2">
            <code className="text-sm text-fg-muted">{v}</code>
            <Text variant={v}>{roleSamples[v]}</Text>
            <code className="truncate text-caption text-fg-faint">{textStyles[v]}</code>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-1">
        <h2 className="text-md font-semibold text-fg">Rules</h2>
        <ul className="list-disc pl-5 text-base text-fg-secondary [&_li]:py-0.5">
          <li>One <b>page-title</b> per page. Card titles are <b>card-title</b>, never larger.</li>
          <li>Body text is 13px; tables are 12.5px. Nothing in the product is smaller than 10px (<b>micro</b>).</li>
          <li>Figures use tabular numbers so columns line up; money is right-aligned.</li>
          <li>Hierarchy comes from weight and colour (fg → secondary → muted → faint) before size.</li>
          <li>Sentence case everywhere ("Pay runs", not "Pay Runs"); only <b>overline</b> is uppercase.</li>
          <li>Green and red text only for money moving in or out and for changes; never for decoration.</li>
        </ul>
      </section>
      <section className="flex flex-col gap-1">
        <h2 className="text-md font-semibold text-fg">Size scale</h2>
        {Object.entries(tokens.fontSize as Record<string, Leaf>).map(([k, leaf]) => (
          <div key={k} className="flex items-baseline gap-4 border-b border-line-subtle py-2">
            <code className="w-24 shrink-0 text-sm text-fg-muted">text-{k}</code>
            <code className="w-24 shrink-0 text-sm text-fg-faint">{leaf.value} / {leaf.lineHeight}</code>
            <span className="text-fg" style={{ fontSize: `var(${varName(['fontSize', k])})`, lineHeight: `var(${varName(['lineHeight', k])})` }}>Net pay for October ₦15,240,000</span>
          </div>
        ))}
      </section>
    </div>
  ),
};

const roleSamples: Record<TextVariant, string> = {
  display: '₦15,240,000', 'page-title': 'Payroll runs', figure: '₦19.9M', 'figure-sm': '₦4,700,000', 'panel-title': 'October 2024 pay run',
  'section-title': 'Leave policy', 'card-title': 'Payroll cost', body: '248 employees are paid on 28 October.', 'body-strong': 'Ada Okafor',
  table: 'GTBank ••4821', label: 'Basic salary', caption: 'Updated 5 minutes ago', overline: 'Summary', micro: 'HR',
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

/** Motion: timing tokens, interaction animations and the first-visit page entrance, all live. */
export const Motion: Story = {
  render: () => (
    <div className="flex max-w-page flex-col gap-8">
      <MotionTokens />
      <MotionInteractions />
      <MotionEntrance />
    </div>
  ),
};
