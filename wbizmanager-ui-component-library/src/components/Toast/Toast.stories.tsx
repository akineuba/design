import type { Meta, StoryObj } from '@storybook/react';
import { Toast, ToastProvider, useToast } from './Toast';
import { Button } from '../Button/Button';

const meta = { title: 'Components/Feedback/Toast', component: Toast, parameters: { layout: 'padded' }, args: { title: 'Invoice INV-0418 sent' } } satisfies Meta<typeof Toast>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Kinds: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <Toast kind="success" title="Invoice INV-0418 sent" description="Chioma Eze will get it by email." action={{ label: 'View', onClick: () => {} }} onClose={() => {}} />
      <Toast kind="info" title="Pay run is processing" description="We'll tell you when payslips are ready." onClose={() => {}} />
      <Toast kind="warning" title="3 employees have no bank details" action={{ label: 'Review', onClick: () => {} }} onClose={() => {}} />
      <Toast kind="danger" title="Couldn't post journal JV-0092" description="The period Sep 2024 is closed." onClose={() => {}} />
      <Toast kind="success" title="Customer deleted" action={{ label: 'Undo', onClick: () => {} }} onClose={() => {}} />
    </div>
  ),
};

function Trigger() {
  const toast = useToast();
  return <Button onClick={() => toast({ title: 'Pay run approved', description: 'PR-2024-10 · ₦15.2M', action: { label: 'View', onClick: () => {} } })}>Approve pay run</Button>;
}
export const Live: Story = { name: 'With ToastProvider', render: () => <ToastProvider><div className="h-[300px]"><Trigger /></div></ToastProvider> };
