import type { Meta, StoryObj } from '@storybook/react';
import { ActionMenu } from './ActionMenu';
import { EyeIcon, EditIcon, CopyIcon, TrashIcon } from '../../icons';

const meta = { title: 'Components/Actions/ActionMenu', component: ActionMenu, parameters: { layout: 'padded' }, args: { label: 'Actions for INV-0431', align: 'start', items: [{ label: 'View', icon: <EyeIcon /> }, { label: 'Edit', icon: <EditIcon /> }, { label: 'Duplicate', icon: <CopyIcon /> }, { label: 'Void', icon: <TrashIcon />, tone: 'danger' }] } } satisfies Meta<typeof ActionMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="h-chart"><ActionMenu {...a} /></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { name: 'On a phone (action sheet)', render: (a) => <div className="h-chart"><ActionMenu {...a} defaultOpen /></div>, parameters: { viewport: { defaultViewport: 'phone' } } };

// The page's main "+ Add ▾" button when it creates one of several things.
export const AddMenu: Story = {
  name: 'Add menu (primary)',
  args: { variant: 'primary', label: 'Add', align: 'end', items: [{ label: 'Employee' }, { label: 'Leave request' }, { label: 'Job posting' }] },
  render: (a) => <div className="flex h-chart justify-end"><ActionMenu {...a} /></div>,
};
