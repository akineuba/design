import type { Meta, StoryObj } from '@storybook/react';
import { LineChart } from './LineChart';
import { Card } from '../Card/Card';

const meta = { title: 'Components/Charts/LineChart', component: LineChart, parameters: { layout: 'padded' }, args: { categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'], series: [{ name: '2024', values: [14, 15.5, 16, 17.8, 18.2, 17.6, 19.4, 20.1, 21.6, 24.4] }, { name: '2023', color: 'chart-2', dashed: true, values: [12, 13.1, 14.2, 14.8, 15.1, 15.9, 16.4, 16.2, 17.8, 18.3] }] } } satisfies Meta<typeof LineChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Area: Story = { render: (a) => <Card title="Revenue" caption="₦ millions"><LineChart {...a} format={(v) => `${v}M`} /></Card> };
