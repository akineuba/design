import type { Meta, StoryObj } from '@storybook/react';
import { Text, Heading, textStyles, type TextVariant } from './Typography';

const meta = { title: 'Components/Data display/Text', component: Text, parameters: { layout: 'padded' }, args: { children: 'Net pay for October' } } satisfies Meta<typeof Text>;
export default meta;
type Story = StoryObj<typeof meta>;

const samples: Record<TextVariant, [string, string]> = {
  display: ['₦15,240,000', 'HighlightCard figure'],
  'page-title': ['Payroll runs', 'PageHeader, DetailHeader'],
  figure: ['₦19.9M', 'StatCard value'],
  'figure-sm': ['₦4,700,000', 'SummaryStrip, PanelTiles'],
  'panel-title': ['October 2024 pay run', 'SidePanel, Modal, ConfirmDialog'],
  'section-title': ['Leave policy', 'Heading in page content, outside cards'],
  'card-title': ['Payroll cost', 'Card, Accordion card, list item name'],
  body: ['248 employees are paid on 28 October.', 'Default text, form values'],
  'body-strong': ['Ada Okafor', 'Names and emphasis in body text'],
  table: ['GTBank ••4821', 'Table cells'],
  label: ['Basic salary', 'Field labels, small buttons, chips'],
  caption: ['Updated 5 minutes ago', 'Meta lines, hints, timestamps'],
  overline: ['Summary', 'Section labels in panels and menus'],
  micro: ['HR', 'Rail labels, weekday initials'],
};

export const Styles: Story = {
  name: 'All text styles',
  render: () => (
    <div className="flex max-w-page flex-col">
      {(Object.keys(textStyles) as TextVariant[]).map((v) => (
        <div key={v} className="grid grid-cols-[140px_1fr_260px] items-baseline gap-4 border-b border-line-subtle py-2.5">
          <code className="text-sm text-fg-muted">{v}</code>
          <Text variant={v}>{samples[v][0]}</Text>
          <span className="text-caption text-fg-faint">{samples[v][1]}</span>
        </div>
      ))}
    </div>
  ),
};

export const Headings: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Heading level={1}>Employees</Heading>
      <Heading level={2}>New employee</Heading>
      <Heading level={3}>Leave policy</Heading>
      <Heading level={4}>Headcount by department</Heading>
    </div>
  ),
};

export const Tones: Story = { render: () => <div className="flex flex-col gap-1"><Text variant="body-strong" tone="success" numeric>+₦1,200,000 received</Text><Text variant="body-strong" tone="danger" numeric>−₦340,000 overdue</Text><Text variant="caption" tone="warning">3 employees missing bank details</Text></div> };
