import type { Meta, StoryObj } from '@storybook/react';
import { BarChart } from './BarChart';
import { Card } from '../Card/Card';
import { Legend } from '../Legend/Legend';

const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];
const meta = { title: 'Components/Charts/BarChart', component: BarChart, parameters: { layout: 'padded' }, args: { categories: months, series: [{ name: 'Net pay', color: 'chart-1', values: [11, 12, 12.4, 13.1, 14.6, 15.2] }, { name: 'PAYE tax', color: 'chart-2', values: [2.1, 2.3, 2.4, 2.6, 2.7, 2.8] }, { name: 'Pension', color: 'chart-3', values: [1.4, 1.5, 1.6, 1.7, 1.8, 1.9] }], highlight: 5 } } satisfies Meta<typeof BarChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Stacked: Story = { render: (a) => <Card title="Payroll cost" caption="₦ millions"><BarChart {...a} format={(v) => `${v}M`} /><Legend className="mt-3" items={[{ label: 'Net pay', color: 'chart-1' }, { label: 'PAYE tax', color: 'chart-2' }, { label: 'Pension', color: 'chart-3' }]} /></Card> };
export const GroupedWithLine: Story = { name: 'Grouped + net line (cash flow)', render: () => <Card title="Cash flow" caption="₦ millions"><BarChart mode="grouped" format={(v) => `${v}M`} categories={months} series={[{ name: 'Money in', color: 'green', values: [31, 34, 29, 36, 39.4, 42.7] }, { name: 'Money out', color: 'rose', values: [-28, -30, -31, -33, -36.7, -37.6] }]} line={{ name: 'Net', values: [3, 4, -2, 3, 2.7, 5.1] }} /></Card> };
