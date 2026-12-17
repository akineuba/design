import type { Meta, StoryObj } from '@storybook/react';
import { Grid, Stack } from './Grid';
import { Card } from '../Card/Card';

const meta = { title: 'Components/Layout/Grid', component: Grid, parameters: { layout: 'padded' }, args: { cols: '3', children: null }, argTypes: { cols: { control: 'inline-radio', options: ['1', '2', '3', '4', 'main-side', 'side-main', '2-1'] } } } satisfies Meta<typeof Grid>;
export default meta;
type Story = StoryObj<typeof meta>;

const box = (t: string, lines = 2) => <Card title={t}>{Array.from({ length: lines }, (_, i) => <p key={i} className="text-base text-fg-muted">Row {i + 1}</p>)}</Card>;
export const EqualHeights: Story = { render: (a) => <Grid cols={a.cols}>{box('Short', 1)}{box('Taller', 4)}{box('Medium', 2)}</Grid> };
export const MainSide: Story = { name: 'main-side (detail pages)', render: () => <Grid cols="main-side">{box('Details', 5)}{box('Leave balance', 2)}</Grid> };
export const StackedColumn: Story = { name: 'Stack in one column', render: () => <Grid cols="2-1">{box('Chart', 8)}<Stack>{box('Highlight', 2)}{box('Breakdown', 2)}</Stack></Grid> };
