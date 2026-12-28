import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';
import { PlusIcon, DownloadIcon, CloseCircleIcon, TickCircleIcon, TrashIcon, CompassIcon } from '../../icons';

const meta = {
  title: 'Components/Actions/Button',
  component: Button,
  args: { children: 'Save', variant: 'primary', size: 'md' },
  argTypes: { variant: { control: 'inline-radio', options: ['primary', 'secondary', 'tertiary', 'destructive', 'inverse'] }, size: { control: 'inline-radio', options: ['sm', 'md'] } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { leadingIcon: <PlusIcon />, children: 'New invoice' } };
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button leadingIcon={<PlusIcon />}>New invoice</Button>
      <Button variant="secondary" leadingIcon={<DownloadIcon />}>Download</Button>
      <Button variant="tertiary" leadingIcon={<CompassIcon />}>Tour</Button>
      <Button variant="destructive" leadingIcon={<CloseCircleIcon />}>Cancel</Button>
    </div>
  ),
};
export const PanelFooter: Story = { name: 'Footer: Cancel + primary', render: () => <div className="flex justify-end gap-2"><Button variant="destructive">Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save</Button></div> };
export const DeleteConfirmation: Story = { name: 'Footer: confirm a red action', render: () => <div className="flex justify-end gap-2"><Button variant="secondary">Keep invoice</Button><Button variant="destructive" leadingIcon={<TrashIcon />}>Void invoice</Button></div> };
export const Small: Story = { render: () => <div className="flex gap-2"><Button size="sm" variant="secondary">Columns</Button><Button size="sm">Approve</Button></div> };
export const States: Story = { render: () => <div className="flex gap-2"><Button disabled>Disabled</Button><Button loading>Saving</Button><Button variant="secondary" iconOnly aria-label="Download"><DownloadIcon /></Button></div> };
export const Inverse: Story = { render: () => <div className="rounded-xl bg-highlight p-4"><Button variant="inverse" size="sm">Review pay run</Button></div> };
