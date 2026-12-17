import type { Meta, StoryObj } from '@storybook/react';
import { Popover } from './Popover';
import { Button } from '../Button/Button';
import { Switch } from '../Switch/Switch';
import { SettingIcon } from '../../icons';

const meta = { title: 'Components/Overlays/Popover', component: Popover, parameters: { layout: 'padded' }, args: { trigger: () => null, children: null } } satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The base for FilterPopover, ColumnCustomizer and the date pickers. Use it directly for small settings like these. */
export const QuickSettings: Story = {
  name: 'Quick settings',
  render: () => (
    <div className="h-[260px]">
      <Popover
        defaultOpen
        title="Report options"
        trigger={({ toggle, open }) => <Button size="sm" variant="secondary" leadingIcon={<SettingIcon />} onClick={toggle} aria-expanded={open}>Options</Button>}
        footer={(close) => <><Button size="sm" variant="destructive" onClick={close}>Cancel</Button><Button size="sm" onClick={close}>Apply</Button></>}
      >
        <Switch checked label="Show zero balances" />
        <Switch checked={false} label="Include inactive accounts" />
        <Switch checked label="Compare with last year" />
      </Popover>
    </div>
  ),
};

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { ...QuickSettings, name: 'On a phone (bottom sheet)', parameters: { viewport: { defaultViewport: 'phone' } } };
