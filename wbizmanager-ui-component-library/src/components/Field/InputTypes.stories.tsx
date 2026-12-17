import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ReactNode } from 'react';
import { Input, Textarea } from '../Input/Input';
import { Select } from '../Select/Select';
import { MultiSelect } from '../MultiSelect/MultiSelect';
import { DatePicker, DateRangePicker, type DateRange } from '../DatePicker/DatePicker';
import { NumberInput } from '../NumberInput/NumberInput';
import { MoneyInput } from '../MoneyInput/MoneyInput';
import { PhoneInput } from '../PhoneInput/PhoneInput';
import { PasswordInput } from '../PasswordInput/PasswordInput';
import { SearchInput } from '../SearchInput/SearchInput';
import { RichTextField } from '../RichTextField/RichTextField';
import { FileUpload } from '../FileUpload/FileUpload';
import { Checkbox } from '../Checkbox/Checkbox';
import { RadioGroup } from '../Radio/Radio';
import { Switch } from '../Switch/Switch';
import { MailIcon, LinkIcon } from '../../icons';

const meta: Meta = { title: 'Components/Forms/Input types', parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

const Row = ({ name, use, children }: { name: string; use: string; children: ReactNode }) => (
  <div className="grid grid-cols-[200px_minmax(0,360px)] items-start gap-6 border-b border-line-subtle py-4">
    <div><p className="text-base font-semibold text-fg">{name}</p><p className="mt-0.5 text-caption text-fg-muted">{use}</p></div>
    <div>{children}</div>
  </div>
);

function All() {
  const [sel, setSel] = useState('finance');
  const [multi, setMulti] = useState(['0', '2']);
  const [date, setDate] = useState<string | undefined>('2024-10-12');
  const [range, setRange] = useState<DateRange>({ from: '2024-10-01', to: '2024-10-31' });
  const [n, setN] = useState<number | undefined>(3);
  const [money, setMoney] = useState<number | undefined>(1250000);
  const [phone, setPhone] = useState('803 555 0142');
  const [pw, setPw] = useState('');
  const [radio, setRadio] = useState('monthly');
  const [sw, setSw] = useState(true);
  return (
    <div className="max-w-page">
      <Row name="Text" use="Names, codes, references"><Input label="Customer name" required placeholder="e.g. Quantum Solutions" /></Row>
      <Row name="Email" use="Input type=email with a mail icon"><Input label="Email" type="email" prefix={<MailIcon />} placeholder="name@company.com" /></Row>
      <Row name="URL" use="Websites, links"><Input label="Website" type="url" prefix={<LinkIcon />} placeholder="https://" /></Row>
      <Row name="Phone" use="PhoneInput · country code picker"><PhoneInput label="Phone" value={phone} onChange={setPhone} /></Row>
      <Row name="Password" use="PasswordInput · show / hide, strength"><PasswordInput label="New password" showStrength value={pw} onChange={(e) => setPw(e.target.value)} /></Row>
      <Row name="Number" use="NumberInput · counts, days, rates"><NumberInput label="Leave days" unit="days" value={n} onChange={setN} /></Row>
      <Row name="Quantity" use="NumberInput stepper · small whole counts"><NumberInput label="Quantity" stepper min={1} value={n} onChange={setN} /></Row>
      <Row name="Money" use="MoneyInput · amounts, salaries, balances"><MoneyInput label="Basic salary" value={money} onChange={setMoney} /></Row>
      <Row name="Percent" use="NumberInput with a % unit"><NumberInput label="Discount" unit="%" value={10} /></Row>
      <Row name="Date" use="DatePicker · one date"><DatePicker label="Invoice date" value={date} onChange={setDate} /></Row>
      <Row name="Date range" use="DateRangePicker · periods"><DateRangePicker label="Period" value={range} onChange={setRange} /></Row>
      <Row name="Time" use="Input type=time"><Input label="Clock-in" type="time" defaultValue="08:30" /></Row>
      <Row name="Select" use="One of many; search after 7 options"><Select label="Department" value={sel} onChange={setSel} options={[{ value: 'finance', label: 'Finance' }, { value: 'ops', label: 'Operations' }, { value: 'hr', label: 'Human Resources' }]} /></Row>
      <Row name="Multi-select" use="Several of many, shown as chips"><MultiSelect label="Approvers" value={multi} onChange={setMulti} options={['Ada Okafor', 'Tobi Adeyemi', 'Chioma Eze', 'Kunle Bakare'].map((l, i) => ({ value: String(i), label: l }))} /></Row>
      <Row name="Radio group" use="One of 2–5 visible options"><RadioGroup label="Pay frequency" direction="row" value={radio} onChange={setRadio} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'biweekly', label: 'Every 2 weeks' }]} /></Row>
      <Row name="Checkbox" use="Agree, include, select rows"><Checkbox label="Send a copy to the customer" defaultChecked /></Row>
      <Row name="Switch" use="Settings that apply at once"><Switch checked={sw} onChange={setSw} label="Active" description="Hidden from new invoices when off" /></Row>
      <Row name="Search" use="SearchInput · lists and toolbars"><SearchInput placeholder="Search invoices" /></Row>
      <Row name="Textarea" use="Plain notes and reasons"><Textarea label="Reason" placeholder="Add a note for the approver" /></Row>
      <Row name="Rich text" use="RichTextField · customer-facing text"><RichTextField label="Terms" defaultValue="<p>Payment due within <b>30 days</b>.</p>" rows={2} /></Row>
      <Row name="File" use="FileUpload · receipts, documents"><FileUpload label="Receipt" /></Row>
    </div>
  );
}

/** Every field type in the system, with what it's for. Pick the most specific one: MoneyInput, not Input with ₦. */
export const AllTypes: Story = { name: 'All input types', render: () => <All /> };
