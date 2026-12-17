import type { Meta, StoryObj } from '@storybook/react';
import { Tooltip } from './Tooltip';
import { Button } from '../Button/Button';
import { InfoIcon, PrinterIcon } from '../../icons';

const meta = { title: 'Components/Overlays/Tooltip', component: Tooltip, parameters: { layout: 'padded' }, args: { content: 'Print', children: null } } satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Examples: Story = {
  render: () => (
    <div className="flex items-center gap-8 pt-10">
      <Tooltip content="Print payslips"><Button variant="secondary" iconOnly leadingIcon={<PrinterIcon />} aria-label="Print payslips" /></Tooltip>
      <span className="flex items-center gap-1 text-base text-fg-secondary">Net pay
        <Tooltip content="Gross pay minus tax, pension and other deductions"><span tabIndex={0} className="size-icon-sm text-fg-faint"><InfoIcon /></span></Tooltip>
      </span>
    </div>
  ),
};
