// Story-only form bodies shared by the SidePanel stories and the Panels & popups sample screens.
import { useState } from 'react';
import { Accordion, AccordionItem } from '../components/Accordion/Accordion';
import { Input, Textarea } from '../components/Input/Input';
import { Select } from '../components/Select/Select';
import { RadioGroup } from '../components/Radio/Radio';
import { PhoneInput } from '../components/PhoneInput/PhoneInput';
import { MoneyInput } from '../components/MoneyInput/MoneyInput';
import { DatePicker } from '../components/DatePicker/DatePicker';
import { DescriptionList } from '../components/DescriptionList/DescriptionList';
import { PanelSection, PanelTiles } from '../components/SidePanel/SidePanel';
import { LineItems } from '../components/LineItems/LineItems';
import { Switch } from '../components/Switch/Switch';
import { NumberInput } from '../components/NumberInput/NumberInput';

const states = ['Lagos', 'Abuja (FCT)', 'Rivers', 'Oyo', 'Kano'].map((s) => ({ value: s, label: s }));

/** Customer, view mode: read-only sections. */
export function CustomerView() {
  return (
    <>
      <PanelTiles items={[{ label: 'Outstanding', value: '₦1.42M' }, { label: 'Overdue', value: '₦340K' }, { label: 'Paid this year', value: '₦8.9M' }]} />
      <PanelSection title="Primary contact">
        <DescriptionList items={[{ label: 'Name', value: 'Mr David Olabode' }, { label: 'Email', value: 'd.olabode@quantum.ng' }, { label: 'Phone', value: '+234 803 555 0142' }]} />
      </PanelSection>
      <PanelSection title="Company">
        <DescriptionList items={[{ label: 'Type', value: 'Business' }, { label: 'Company', value: 'Quantum Solutions Ltd' }, { label: 'TIN', value: '12345678-0001' }]} />
      </PanelSection>
      <PanelSection title="Billing address">
        <DescriptionList items={[{ label: 'Street', value: '14 Adeola Odeku St' }, { label: 'City', value: 'Victoria Island, Lagos' }]} />
      </PanelSection>
    </>
  );
}

/** Customer, create / edit mode: collapsible form sections. */
export function CustomerForm({ filled }: { filled?: boolean }) {
  const [type, setType] = useState(filled ? 'business' : '');
  const [phone, setPhone] = useState(filled ? '803 555 0142' : '');
  const [state, setState] = useState(filled ? 'Lagos' : '');
  return (
    <Accordion defaultOpen={['contact', 'company']}>
      <AccordionItem value="contact" title="Primary contact">
        <RadioGroup label="Customer type" direction="row" value={type} onChange={setType} options={[{ value: 'individual', label: 'Individual' }, { value: 'business', label: 'Business' }]} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="First name" required defaultValue={filled ? 'David' : undefined} />
          <Input label="Last name" required defaultValue={filled ? 'Olabode' : undefined} />
        </div>
        <Input label="Email" type="email" defaultValue={filled ? 'd.olabode@quantum.ng' : undefined} />
        <PhoneInput label="Phone" value={phone} onChange={setPhone} />
      </AccordionItem>
      <AccordionItem value="company" title="Company details">
        <Input label="Company name" defaultValue={filled ? 'Quantum Solutions Ltd' : undefined} />
        <Input label="Tax ID (TIN)" defaultValue={filled ? '12345678-0001' : undefined} />
      </AccordionItem>
      <AccordionItem value="billing" title="Billing address">
        <Input label="Street" defaultValue={filled ? '14 Adeola Odeku St' : undefined} />
        <div className="grid grid-cols-2 gap-3"><Input label="City" defaultValue={filled ? 'Victoria Island' : undefined} /><Select label="State" options={states} value={state} onChange={setState} /></div>
      </AccordionItem>
      <AccordionItem value="opening" title="Opening balance" aside={<span className="text-caption text-fg-muted">Optional</span>}>
        <Select label="Receivable account" options={[{ value: '1200', label: 'Accounts receivable', meta: '1200' }]} value="1200" />
        <MoneyInput label="Amount owed today" />
      </AccordionItem>
    </Accordion>
  );
}

/** Short flat form for a small panel: Tax. */
export function TaxForm() {
  const [rate, setRate] = useState<number | undefined>(7.5);
  const [on, setOn] = useState(true);
  return (
    <>
      <Input label="Tax name" required placeholder="e.g. VAT" defaultValue="VAT" />
      <div className="grid grid-cols-2 gap-3">
        <NumberInput label="Rate" unit="%" required value={rate} onChange={setRate} />
        <Select label="Type" value="sales" options={[{ value: 'sales', label: 'Sales tax' }, { value: 'wht', label: 'Withholding' }]} />
      </div>
      <Select label="Tax payable account" value="2200" options={[{ value: '2200', label: 'VAT payable', meta: '2200' }]} />
      <Switch checked={on} onChange={setOn} label="Active" description="Inactive taxes are hidden on new invoices and bills." />
    </>
  );
}

type Line = { id: string; item: string; account: string; qty?: number; rate?: number };
const ngn = (n: number) => `₦${n.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`;

/** New bill: header fields in two columns, then line items with totals. Needs a large panel. */
export function BillForm() {
  const [vendor, setVendor] = useState('acme');
  const [date, setDate] = useState<string | undefined>('2024-10-14');
  const [due, setDue] = useState<string | undefined>('2024-11-13');
  const [rows, setRows] = useState<Line[]>([
    { id: '1', item: 'Printer toner (black)', account: '6300', qty: 6, rate: 28500 },
    { id: '2', item: 'A4 paper, 80gsm (box)', account: '6300', qty: 10, rate: 14200 },
  ]);
  const amount = (r: Line) => (r.qty ?? 0) * (r.rate ?? 0);
  const sub = rows.reduce((s, r) => s + amount(r), 0);
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <Select label="Vendor" required value={vendor} onChange={setVendor} options={[{ value: 'acme', label: 'Acme Office Supplies', meta: 'V-0012' }, { value: 'tech', label: 'TechHub Nigeria', meta: 'V-0031' }]} onAddNew={() => {}} addNewLabel="Add new vendor" />
        <Input label="Bill number" required defaultValue="ACM-55102" />
        <DatePicker label="Bill date" required value={date} onChange={setDate} />
        <DatePicker label="Due date" value={due} onChange={setDue} hint="Net 30" />
      </div>
      <PanelSection title="Items">
        <LineItems<Line>
          rows={rows}
          onChange={setRows}
          newRow={() => ({ id: String(Date.now()), item: '', account: '' })}
          columns={[
            { key: 'item', label: 'Item', placeholder: 'Describe the item' },
            { key: 'qty', label: 'Qty', type: 'number', width: '64px' },
            { key: 'rate', label: 'Rate (₦)', type: 'money', width: '112px' },
            { key: 'id', label: 'Amount (₦)', type: 'computed', width: '120px', compute: (r) => amount(r).toLocaleString('en-NG') },
          ]}
          totals={[{ label: 'Subtotal', value: ngn(sub) }, { label: 'VAT (7.5%)', value: ngn(sub * 0.075) }, { label: 'Total', value: ngn(sub * 1.075) }]}
        />
      </PanelSection>
      <Textarea label="Notes" placeholder="Visible only to your team" rows={2} />
    </>
  );
}
