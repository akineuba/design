import type { Meta, StoryObj } from '@storybook/react';
import { DetailHeader } from './DetailHeader';
import { Avatar } from '../Avatar/Avatar';
import { StatusPill } from '../StatusPill/StatusPill';
import { Button } from '../Button/Button';
import { PageTabs } from '../Tabs/Tabs';
import { EditIcon, MailIcon } from '../../icons';

const meta = { title: 'Components/Layout/DetailHeader', component: DetailHeader, parameters: { layout: 'padded' }, args: { title: 'Tobi Adeyemi' } } satisfies Meta<typeof DetailHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Person: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <DetailHeader back={{ label: 'Employees' }} leading={<Avatar name="Tobi Adeyemi" size="xl" color="sky" />} title="Tobi Adeyemi" status={<StatusPill kind="success">Active</StatusPill>} meta={['EMP-0142', 'Senior Product Designer', 'Engineering']} actions={<><Button variant="secondary" leadingIcon={<MailIcon />}>Message</Button><Button variant="secondary" leadingIcon={<EditIcon />}>Edit</Button></>} />
      <PageTabs value="overview" items={[{ id: 'overview', label: 'Overview' }, { id: 'job', label: 'Job & pay' }, { id: 'leave', label: 'Leave' }]} />
    </div>
  ),
};
