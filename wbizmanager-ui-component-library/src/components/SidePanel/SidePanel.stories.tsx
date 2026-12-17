import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { SidePanel, PanelSection, PanelTiles } from './SidePanel';
import { Button } from '../Button/Button';
import { StatusPill } from '../StatusPill/StatusPill';
import { DescriptionList } from '../DescriptionList/DescriptionList';
import { ProgressTimeline } from '../Timeline/Timeline';
import { ActionMenu } from '../ActionMenu/ActionMenu';
import { CustomerForm, CustomerView, TaxForm, BillForm } from '../../sample-screens/demo-forms';
import { CopyIcon, EditIcon, PenIcon, PrinterIcon, SaveIcon, TickCircleIcon, TrashIcon } from '../../icons';

const meta = {
  title: 'Components/Overlays/SidePanel',
  component: SidePanel,
  parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '760px' } } },
  args: { open: true, onClose: () => {}, title: 'October 2024', children: null },
} satisfies Meta<typeof SidePanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Page behind the panel, so each story shows the panel as it appears over a list. */
const Stage = ({ children }: { children: ReactNode }) => <div className="h-screen bg-surface-page">{children}</div>;

/** View a record: status, figures, details, approval trail. Approve / Reject in the footer. */
export const ViewRecord: Story = {
  name: 'View a record',
  render: () => (
    <Stage>
      <SidePanel open onClose={() => {}} status={<StatusPill kind="warning">Awaiting approval</StatusPill>} title="October 2024" meta="PR-2024-10 · Pays 28 Oct"
        headerActions={<ActionMenu label="More actions" items={[{ label: 'Print payslips', icon: <PrinterIcon /> }, { label: 'Duplicate', icon: <CopyIcon /> }, { label: 'Delete draft', icon: <TrashIcon />, tone: 'danger' }]} />}
        footer={<><Button variant="destructive">Reject</Button><Button leadingIcon={<TickCircleIcon />}>Approve</Button></>}>
        <PanelTiles items={[{ label: 'Gross', value: '₦19.9M' }, { label: 'Deductions', value: '₦4.7M' }, { label: 'Net', value: '₦15.2M' }]} />
        <PanelSection title="Details"><DescriptionList items={[{ label: 'Employees', value: '248' }, { label: 'Bank', value: 'GTBank ••4821' }, { label: 'Prepared by', value: 'Ada Okafor' }]} /></PanelSection>
        <PanelSection title="Approval"><ProgressTimeline steps={[{ title: 'Prepared', meta: 'Ada Okafor · 24 Oct', state: 'done' }, { title: 'Finance approval', meta: 'Waiting for you', state: 'current' }, { title: 'Paid', state: 'upcoming' }]} /></PanelSection>
      </SidePanel>
    </Stage>
  ),
};

function ViewEdit() {
  const [mode, setMode] = useState<'view' | 'edit'>('view');
  const view = mode === 'view';
  return (
    <Stage>
      <SidePanel open onClose={() => {}} status={<StatusPill kind="success">Active</StatusPill>} title={view ? 'Quantum Solutions Ltd' : 'Edit customer'} meta={view ? 'CUS-0042 · Customer since Mar 2022' : 'Quantum Solutions Ltd'}
        headerActions={view && <Button size="sm" variant="secondary" leadingIcon={<EditIcon />} onClick={() => setMode('edit')}>Edit</Button>}
        footerStart={view ? <Button variant="destructive" leadingIcon={<TrashIcon />}>Delete</Button> : undefined}
        footer={view ? <Button leadingIcon={<PenIcon />}>New invoice</Button> : <><Button variant="destructive" onClick={() => setMode('view')}>Cancel</Button><Button leadingIcon={<SaveIcon />} onClick={() => setMode('view')}>Save changes</Button></>}>
        {view ? <CustomerView /> : <CustomerForm filled />}
      </SidePanel>
    </Stage>
  );
}
/** One panel for view and edit: Edit swaps the read-only sections for the form in place. Cancel returns to view. */
export const ViewThenEdit: Story = { name: 'View → edit', render: () => <ViewEdit /> };

/** Create: long forms split into collapsible sections, the first open. */
export const CreateWithSections: Story = {
  name: 'Create with sections',
  render: () => (
    <Stage>
      <SidePanel open onClose={() => {}} title="New customer" footerStart={<Button variant="tertiary">Save as draft</Button>} footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save customer</Button></>}>
        <CustomerForm />
      </SidePanel>
    </Stage>
  ),
};

/** sm 400px: short flat forms with no sections. */
export const Small: Story = {
  name: 'Small (flat form)',
  render: () => (
    <Stage>
      <SidePanel open onClose={() => {}} size="sm" title="New tax" footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save tax</Button></>}>
        <TaxForm />
      </SidePanel>
    </Stage>
  ),
};

/** lg 600px: two-column header fields and line items. */
export const LargeWithLineItems: Story = {
  name: 'Large (line items)',
  render: () => (
    <Stage>
      <SidePanel open onClose={() => {}} size="lg" title="New bill" footerStart={<Button variant="tertiary">Save as draft</Button>} footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save bill</Button></>}>
        <BillForm />
      </SidePanel>
    </Stage>
  ),
};

/** A panel opened from another panel (an approver, a line's details) replaces it, with a back arrow. */
export const Stacked: Story = {
  name: 'Stacked (back arrow)',
  render: () => (
    <Stage>
      <SidePanel open onClose={() => {}} onBack={() => {}} title="Kunle Bakare" meta="Finance approver · Step 2" footer={<Button variant="destructive">Close</Button>}>
        <PanelSection title="Approver"><DescriptionList items={[{ label: 'Role', value: 'Head of Finance' }, { label: 'Limit', value: 'Up to ₦50M' }, { label: 'Backup', value: 'Ngozi Okeke' }]} /></PanelSection>
      </SidePanel>
    </Stage>
  ),
};
