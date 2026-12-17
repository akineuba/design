import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { ConfirmDialog } from './ConfirmDialog';
import { Button } from '../Button/Button';
import { Textarea } from '../Input/Input';
import { DescriptionList } from '../DescriptionList/DescriptionList';

const meta = { title: 'Components/Overlays/ConfirmDialog', component: ConfirmDialog, parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '460px' } } }, args: { open: true, onClose: () => {}, onConfirm: () => {}, title: '', confirmLabel: '' } } satisfies Meta<typeof ConfirmDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

const Shell = ({ children }: { children: (o: boolean, s: (v: boolean) => void) => React.ReactNode }) => { const [o, s] = useState(true); return <div className="h-screen p-6"><Button onClick={() => s(true)}>Open</Button>{children(o, s)}</div>; };

export const Delete: Story = { name: 'Destructive (delete, void, discard)', render: () => <Shell>{(o, s) => <ConfirmDialog open={o} onClose={() => s(false)} onConfirm={() => s(false)} tone="danger" title="Delete customer Quantum Solutions?" description="Their 4 draft invoices are deleted too. Sent and paid invoices stay. This can't be undone." confirmLabel="Delete customer" cancelLabel="Keep customer" />}</Shell> };
export const Discard: Story = { name: 'Unsaved changes', render: () => <Shell>{(o, s) => <ConfirmDialog open={o} onClose={() => s(false)} onConfirm={() => s(false)} tone="danger" title="Discard your changes?" description="You've edited 3 fields on this employee. Closing now loses them." confirmLabel="Discard changes" cancelLabel="Keep editing" />}</Shell> };
export const Reject: Story = { name: 'With a reason', render: () => <Shell>{(o, s) => <ConfirmDialog open={o} onClose={() => s(false)} onConfirm={() => s(false)} tone="danger" title="Reject leave request?" description="Tobi Adeyemi is told by email." confirmLabel="Reject request" cancelLabel="Go back"><Textarea label="Reason" required placeholder="Tell Tobi why, so they can re-apply" /></ConfirmDialog>}</Shell> };
export const Approve: Story = { name: 'Approve / submit', render: () => <Shell>{(o, s) => <ConfirmDialog open={o} onClose={() => s(false)} onConfirm={() => s(false)} title="Approve October pay run?" description="248 employees are paid ₦15.2M on 28 Oct." confirmLabel="Approve pay run"><DescriptionList items={[{ label: 'Gross', value: '₦19.9M' }, { label: 'Deductions', value: '₦4.7M' }, { label: 'Bank', value: 'GTBank ••4821' }]} /></ConfirmDialog>}</Shell> };
