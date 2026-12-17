import type { Meta, StoryObj } from '@storybook/react';
import { RichTextField } from './RichTextField';

const meta = { title: 'Components/Forms/RichTextField', component: RichTextField, parameters: { layout: 'padded' } } satisfies Meta<typeof RichTextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const InvoiceTerms: Story = { name: 'Invoice terms', render: () => <div className="max-w-paper"><RichTextField label="Terms & conditions" hint="Printed at the bottom of every invoice" defaultValue="<p>Payment is due within <b>30 days</b>. Pay into:</p><ul><li>GTBank 0123456789</li><li>Wragby Solutions Ltd</li></ul>" /></div> };
export const Empty: Story = { render: () => <div className="max-w-paper"><RichTextField label="Job description" placeholder="Describe the role, responsibilities and requirements" rows={6} /></div> };
