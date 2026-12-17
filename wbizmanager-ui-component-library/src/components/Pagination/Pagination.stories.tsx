import type { Meta, StoryObj } from '@storybook/react';
import { Pagination } from './Pagination';

const meta = { title: 'Components/Data display/Pagination', component: Pagination, parameters: { layout: 'padded' }, args: { page: 2, pageSize: 10, total: 64, noun: 'invoices' } } satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="rounded-xl border border-line bg-surface"><Pagination {...a} /></div> };
