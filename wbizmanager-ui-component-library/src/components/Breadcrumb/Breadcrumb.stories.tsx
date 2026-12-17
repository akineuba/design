import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumb } from './Breadcrumb';

const meta = { title: 'Components/Shell/Breadcrumb', component: Breadcrumb, parameters: { layout: 'padded' }, args: { items: [{ label: 'HR' }, { label: 'Payroll Management' }, { label: 'Payroll Runs' }, { label: 'October 2024' }] } } satisfies Meta<typeof Breadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
