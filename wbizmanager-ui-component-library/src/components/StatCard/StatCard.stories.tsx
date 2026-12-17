import type { Meta, StoryObj } from '@storybook/react';
import { StatCard } from './StatCard';
import { Grid } from '../Grid/Grid';
import { WalletIcon, ReceiptIcon, UsersIcon, BanknoteIcon } from '../../icons';

const meta = { title: 'Components/Data display/StatCard', component: StatCard, parameters: { layout: 'padded' }, args: { icon: <WalletIcon />, label: 'Net pay · Oct', value: '₦15.2M', trend: { value: '4.2%', direction: 'up', label: 'vs Sep' }, spark: [11, 12, 12.4, 13.1, 14.6, 15.2] }, argTypes: { icon: { control: false } } } satisfies Meta<typeof StatCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-popover"><StatCard {...a} /></div> };
export const Row: Story = {
  name: 'Row of four (dashboards)',
  render: () => (
    <Grid cols="4">
      <StatCard icon={<WalletIcon />} label="Net pay · Oct" value="₦15.2M" trend={{ value: '4.2%', direction: 'up', label: 'vs Sep' }} spark={[11, 12, 12.4, 13.1, 14.6, 15.2]} />
      <StatCard icon={<ReceiptIcon />} tone="violet" label="PAYE tax · Oct" value="₦2.8M" trend={{ value: '1.1%', direction: 'up', good: 'down', label: 'vs Sep' }} />
      <StatCard icon={<UsersIcon />} tone="sky" label="Employees paid" value="248" context="6 joined this month" />
      <StatCard icon={<BanknoteIcon />} tone="green" label="Pension remitted" value="₦1.9M" trend={{ value: '2.0%', direction: 'up', label: 'vs Sep' }} />
    </Grid>
  ),
};
