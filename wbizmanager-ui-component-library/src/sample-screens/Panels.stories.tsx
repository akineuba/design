import { useState, type ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Screen, onPhone } from './shell';
import { Page } from '../components/Grid/Grid';
import { PageHeader } from '../components/PageHeader/PageHeader';
import { Button } from '../components/Button/Button';
import { TableCard, TableToolbar, BulkBar } from '../components/TableCard/TableCard';
import { Tabs } from '../components/Tabs/Tabs';
import { SearchInput } from '../components/SearchInput/SearchInput';
import { FilterChip } from '../components/FilterChip/FilterChip';
import { FilterPopover } from '../components/FilterPopover/FilterPopover';
import { ColumnCustomizer } from '../components/ColumnCustomizer/ColumnCustomizer';
import { Table, type Column } from '../components/Table/Table';
import { ActionMenu } from '../components/ActionMenu/ActionMenu';
import { Pagination } from '../components/Pagination/Pagination';
import { AvatarLabel } from '../components/Avatar/Avatar';
import { StatusPill, type StatusKind } from '../components/StatusPill/StatusPill';
import { SidePanel } from '../components/SidePanel/SidePanel';
import { ConfirmDialog } from '../components/ConfirmDialog/ConfirmDialog';
import { Modal } from '../components/Modal/Modal';
import { Input } from '../components/Input/Input';
import { Select } from '../components/Select/Select';
import { MultiSelect } from '../components/MultiSelect/MultiSelect';
import { DateRangePicker } from '../components/DatePicker/DatePicker';
import { Toast, toastRegion } from '../components/Toast/Toast';
import { ViewToggle } from '../components/ViewToggle/ViewToggle';
import { CustomerForm, CustomerView, BillForm } from './demo-forms';
import { DownloadIcon, EditIcon, EyeIcon, GridIcon, ListIcon, PenIcon, PlusIcon, SaveIcon, TickCircleIcon, TrashIcon } from '../icons';

const meta: Meta = { title: 'Sample Screens/Panels & popups', parameters: { layout: 'fullscreen' } };
export default meta;
type Story = StoryObj;

type Cust = { id: string; name: string; email: string; outstanding: string; overdue: string; status: [StatusKind, string] };
const customers: Cust[] = [
  { id: 'CUS-0042', name: 'Quantum Solutions', email: 'd.olabode@quantum.ng', outstanding: '₦1,420,000', overdue: '₦340,000', status: ['success', 'Active'] },
  { id: 'CUS-0041', name: 'Northwind Retail', email: 'accounts@northwind.ng', outstanding: '₦845,500', overdue: '₦0', status: ['success', 'Active'] },
  { id: 'CUS-0039', name: 'Bluechip Foods', email: 'finance@bluechip.com', outstanding: '₦415,000', overdue: '₦415,000', status: ['success', 'Active'] },
  { id: 'CUS-0036', name: 'Zenith Logistics', email: 'ap@zenithlog.ng', outstanding: '₦1,800,000', overdue: '₦0', status: ['success', 'Active'] },
  { id: 'CUS-0031', name: 'Kora Studios', email: 'hello@kora.studio', outstanding: '₦1,250,000', overdue: '₦1,250,000', status: ['warning', 'On hold'] },
  { id: 'CUS-0027', name: 'Lagos Tech Hub', email: 'billing@lth.ng', outstanding: '₦640,000', overdue: '₦640,000', status: ['success', 'Active'] },
  { id: 'CUS-0019', name: 'Coral Health', email: 'payables@coral.health', outstanding: '₦0', overdue: '₦0', status: ['neutral', 'Inactive'] },
];

function CustomersPage({ panel, filtersOpen, columnsOpen, overlay, toast }: { panel?: ReactNode; filtersOpen?: boolean; columnsOpen?: boolean; overlay?: ReactNode; toast?: ReactNode }) {
  const [tab, setTab] = useState('all');
  const [view, setView] = useState('list');
  const [dept, setDept] = useState<string[]>(['lagos']);
  const [sel, setSel] = useState<string[]>([]);
  const cols: Column<Cust>[] = [
    { key: 'name', header: 'Customer', primary: true, render: (r) => <AvatarLabel name={r.name} meta={r.email} /> },
    { key: 'id', header: 'ID' },
    { key: 'outstanding', header: 'Outstanding', align: 'right', render: (r) => <span className="font-medium text-fg">{r.outstanding}</span> },
    { key: 'overdue', header: 'Overdue', align: 'right', render: (r) => <span className={r.overdue === '₦0' ? 'text-fg-faint' : 'text-rose-ink'}>{r.overdue}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusPill kind={r.status[0]}>{r.status[1]}</StatusPill> },
  ];
  return (
    <Screen page="sales/customers" crumbs={[{ label: 'Sales' }, { label: 'Customers' }]} search="Search customers">
      <Page entrance="sales/customers">
        <PageHeader title="Customers" description="People and companies you sell to" actions={<><Button variant="secondary" leadingIcon={<DownloadIcon />}>Import</Button><Button leadingIcon={<PlusIcon />}>New customer</Button></>} />
        <TableCard
          tabs={<Tabs value={tab} onChange={setTab} items={[{ id: 'all', label: 'All' }, { id: 'active', label: 'Active' }, { id: 'hold', label: 'On hold' }, { id: 'inactive', label: 'Inactive' }]} />}
          toolbar={
            <TableToolbar
              start={<>
                <SearchInput placeholder="Search customers" />
                <FilterChip label="Balance" value="Overdue" onClear={() => {}} />
                <FilterPopover count={1} defaultOpen={filtersOpen} onClear={() => {}}>
                  <MultiSelect label="State" value={dept} onChange={setDept} options={[{ value: 'lagos', label: 'Lagos' }, { value: 'abuja', label: 'Abuja (FCT)' }, { value: 'rivers', label: 'Rivers' }]} />
                  <Select label="Customer type" value="" placeholder="Any type" options={[{ value: 'business', label: 'Business' }, { value: 'individual', label: 'Individual' }]} />
                  <DateRangePicker label="Customer since" placeholder="Any time" />
                </FilterPopover>
              </>}
              end={<>
                <ColumnCustomizer defaultOpen={columnsOpen} columns={[{ key: 'name', label: 'Customer', locked: true }, { key: 'id', label: 'ID' }, { key: 'phone', label: 'Phone' }, { key: 'outstanding', label: 'Outstanding' }, { key: 'overdue', label: 'Overdue' }, { key: 'status', label: 'Status' }]} visible={['name', 'id', 'outstanding', 'overdue', 'status']} onApply={() => {}} />
                <Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button>
                <ViewToggle aria-label="Customers view" value={view} onChange={setView} options={[{ value: 'list', label: 'List view', icon: <ListIcon /> }, { value: 'grid', label: 'Card view', icon: <GridIcon /> }]} />
              </>}
            />
          }
          bulkBar={sel.length ? <BulkBar count={sel.length} onClear={() => setSel([])} actions={<><Button size="sm" variant="secondary" leadingIcon={<DownloadIcon />}>Export</Button><Button size="sm" variant="destructive" leadingIcon={<TrashIcon />}>Delete</Button></>} /> : undefined}
          footer={<Pagination page={1} pageSize={7} total={128} noun="customers" />}
        >
          <Table columns={cols} rows={customers} rowKey={(r) => r.id} selectable selected={sel} onSelectedChange={setSel} activeKey={panel ? 'CUS-0042' : undefined} rowActions={(r) => <ActionMenu label={`Actions for ${r.name}`} items={[{ label: 'View', icon: <EyeIcon /> }, { label: 'Edit', icon: <EditIcon /> }, { label: 'New invoice', icon: <PenIcon /> }, { label: 'Delete', icon: <TrashIcon />, tone: 'danger' }]} />} />
        </TableCard>
      </Page>
      {panel}
      {overlay}
      {toast && <div className={toastRegion}><div className="pointer-events-auto">{toast}</div></div>}
    </Screen>
  );
}

function ViewPanel({ edit: start = false }: { edit?: boolean }) {
  const [edit, setEdit] = useState(start);
  return (
    <SidePanel open onClose={() => {}} status={<StatusPill kind="success">Active</StatusPill>} title={edit ? 'Edit customer' : 'Quantum Solutions Ltd'} meta={edit ? 'Quantum Solutions Ltd · CUS-0042' : 'CUS-0042 · Customer since Mar 2022'}
      headerActions={!edit && <Button size="sm" variant="secondary" leadingIcon={<EditIcon />} onClick={() => setEdit(true)}>Edit</Button>}
      footerStart={!edit && <Button variant="destructive" leadingIcon={<TrashIcon />}>Delete</Button>}
      footer={edit ? <><Button variant="destructive" onClick={() => setEdit(false)}>Cancel</Button><Button leadingIcon={<SaveIcon />} onClick={() => setEdit(false)}>Save changes</Button></> : <Button leadingIcon={<PenIcon />}>New invoice</Button>}>
      {edit ? <CustomerForm filled /> : <CustomerView />}
    </SidePanel>
  );
}

export const ViewRecord: Story = { name: 'Side panel: view a record', render: () => <CustomersPage panel={<ViewPanel />} /> };
export const EditRecord: Story = { name: 'Side panel: edit a record', render: () => <CustomersPage panel={<ViewPanel edit />} /> };
export const CreateRecord: Story = {
  name: 'Side panel: create (sections)',
  render: () => <CustomersPage panel={<SidePanel open onClose={() => {}} title="New customer" footerStart={<Button variant="tertiary">Save as draft</Button>} footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save customer</Button></>}><CustomerForm /></SidePanel>} />,
};
export const NewBill: Story = {
  name: 'Side panel: large with line items',
  render: () => (
    <Screen page="purchases/bills" crumbs={[{ label: 'Purchases' }, { label: 'Bills' }]}>
      <Page entrance="purchases/bills"><PageHeader title="Bills" description="What you owe vendors" actions={<Button leadingIcon={<PlusIcon />}>New bill</Button>} /></Page>
      <SidePanel open onClose={() => {}} size="lg" title="New bill" footerStart={<Button variant="tertiary">Save as draft</Button>} footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save bill</Button></>}>
        <BillForm />
      </SidePanel>
    </Screen>
  ),
};
export const Filters: Story = { name: 'Popup: filters', render: () => <CustomersPage filtersOpen /> };
export const Columns: Story = { name: 'Popup: columns', render: () => <CustomersPage columnsOpen /> };
export const QuickAdd: Story = {
  name: 'Modal: quick-add',
  render: () => <CustomersPage overlay={<Modal open onClose={() => {}} title="Add customer" description="Add the basics now; fill in the rest from the customer's page." footer={<><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save customer</Button></>}><div className="flex flex-col gap-3"><Input label="Customer name" required /><Input label="Email" type="email" /></div></Modal>} />,
};
export const Confirm: Story = {
  name: 'Modal: confirm delete',
  render: () => <CustomersPage overlay={<ConfirmDialog open onClose={() => {}} onConfirm={() => {}} tone="danger" title="Delete Coral Health?" description="They have no invoices, so nothing else changes. This can't be undone." confirmLabel="Delete customer" cancelLabel="Keep customer" />} />,
};
export const Toasted: Story = { name: 'Toast after saving', render: () => <CustomersPage toast={<Toast title="Customer saved" description="Quantum Solutions Ltd" action={{ label: 'View', onClick: () => {} }} onClose={() => {}} />} /> };

// The same screens on a phone (390px). UI Rules › Phones.
export const ViewRecordPhone: Story = { ...ViewRecord, name: 'Side panel: view a record · phone', parameters: { ...ViewRecord.parameters, ...onPhone } };
export const NewBillPhone: Story = { ...NewBill, name: 'Side panel: new bill · phone', parameters: { ...NewBill.parameters, ...onPhone } };
export const FiltersPhone: Story = { ...Filters, name: 'Popup: filters · phone', parameters: { ...Filters.parameters, ...onPhone } };
export const QuickAddPhone: Story = { ...QuickAdd, name: 'Modal: quick add · phone', parameters: { ...QuickAdd.parameters, ...onPhone } };
export const ConfirmPhone: Story = { ...Confirm, name: 'Confirm dialog · phone', parameters: { ...Confirm.parameters, ...onPhone } };
