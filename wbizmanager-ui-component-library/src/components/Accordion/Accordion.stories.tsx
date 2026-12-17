import type { Meta, StoryObj } from '@storybook/react';
import { Accordion, AccordionItem } from './Accordion';
import { Input } from '../Input/Input';
import { Select } from '../Select/Select';
import { PhoneInput } from '../PhoneInput/PhoneInput';
import { Switch } from '../Switch/Switch';
import { StatusPill } from '../StatusPill/StatusPill';

const meta = { title: 'Components/Layout/Accordion', component: Accordion, parameters: { layout: 'padded' }, args: { children: null } } satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Form sections in a SidePanel: the first is open, the rest open on demand. */
export const PanelSections: Story = {
  name: 'Form sections (in a side panel)',
  render: () => (
    <div className="w-side-panel rounded-xl border border-line bg-surface px-5">
      <Accordion defaultOpen={['contact']}>
        <AccordionItem value="contact" title="Primary contact">
          <div className="grid grid-cols-2 gap-3"><Input label="First name" required defaultValue="David" /><Input label="Last name" required defaultValue="Olabode" /></div>
          <Input label="Email" type="email" defaultValue="d.olabode@quantum.ng" />
          <PhoneInput label="Phone" value="803 555 0142" />
        </AccordionItem>
        <AccordionItem value="company" title="Company details" description="Name, tax ID and industry">
          <Input label="Company name" />
        </AccordionItem>
        <AccordionItem value="billing" title="Billing address" error>
          <Input label="Street" error="Enter a street address" />
        </AccordionItem>
        <AccordionItem value="opening" title="Opening balance" aside={<span className="text-caption text-fg-muted">Optional</span>}>
          <Input label="Amount" prefix="₦" />
        </AccordionItem>
      </Accordion>
    </div>
  ),
};

/** Collapsible cards on a long page (settings). */
export const Cards: Story = {
  render: () => (
    <div className="max-w-paper">
      <Accordion variant="card" defaultOpen={['payroll']}>
        <AccordionItem value="payroll" title="Payroll" description="Pay dates, approval and payslips" aside={<StatusPill kind="success">Set up</StatusPill>}>
          <div className="grid grid-cols-2 gap-3"><Select label="Pay frequency" value="monthly" options={[{ value: 'monthly', label: 'Monthly' }, { value: 'biweekly', label: 'Every 2 weeks' }]} /><Input label="Pay day" defaultValue="28" suffix="of the month" /></div>
          <Switch checked label="Two-step approval" description="Finance approves after HR." />
        </AccordionItem>
        <AccordionItem value="leave" title="Leave" description="Leave types and carry-over" aside={<StatusPill kind="neutral">Not set up</StatusPill>}><Input label="Annual leave days" /></AccordionItem>
        <AccordionItem value="holidays" title="Public holidays" description="12 holidays this year"><Input label="Add holiday" /></AccordionItem>
      </Accordion>
    </div>
  ),
};
