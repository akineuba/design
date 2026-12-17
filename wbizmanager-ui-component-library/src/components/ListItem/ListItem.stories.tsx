import type { Meta, StoryObj } from '@storybook/react';
import { List, ListItem } from './ListItem';
import { Avatar } from '../Avatar/Avatar';
import { IconBadge } from '../IconBadge/IconBadge';
import { StatusPill } from '../StatusPill/StatusPill';
import { Card } from '../Card/Card';
import { ReceiptIcon } from '../../icons';

const meta = { title: 'Components/Data display/ListItem', component: ListItem, parameters: { layout: 'padded' }, args: { title: 'Zenith Logistics' } } satisfies Meta<typeof ListItem>;
export default meta;
type Story = StoryObj<typeof meta>;

export const InCard: Story = {
  render: () => (
    <div className="w-side-panel">
      <Card title="Top customers">
        <List>
          <ListItem leading={<Avatar name="Zenith Logistics" />} title="Zenith Logistics" subtitle="38 invoices" trailing="₦24.1M" />
          <ListItem leading={<Avatar name="Bluechip Foods" />} title="Bluechip Foods" subtitle="22 invoices" trailing="₦18.7M" />
          <ListItem leading={<IconBadge icon={<ReceiptIcon />} tone="amber" />} title="PAYE remittance" subtitle="Due 10 Nov" trailing={<StatusPill kind="warning">Due soon</StatusPill>} />
        </List>
      </Card>
    </div>
  ),
};
