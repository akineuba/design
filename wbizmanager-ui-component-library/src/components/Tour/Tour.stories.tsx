import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Tour } from './Tour';
import { Button } from '../Button/Button';
import { Card } from '../Card/Card';
import { Input } from '../Input/Input';
import { HelpIcon } from '../../icons';

const meta = { title: 'Components/Overlays/Tour', component: Tour, parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '520px' } } }, args: { steps: [], open: false, onClose: () => {} } } satisfies Meta<typeof Tour>;
export default meta;
type Story = StoryObj<typeof meta>;

const steps = [
  { target: 'name', title: 'Name the customer', body: 'Use the name on their bank account so payments match on their own.' },
  { target: 'email', title: 'Where invoices go', body: 'Invoices and reminders are sent here. Add more contacts later.' },
  { target: 'save', title: 'Save when you’re done', body: 'The customer is ready to invoice straight away.' },
];

export const HowItWorks: Story = {
  name: 'How it works',
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div className="flex h-screen flex-col gap-4 bg-page p-6">
        <div className="flex justify-end"><Button variant="secondary" leadingIcon={<HelpIcon />} onClick={() => setOpen(true)}>How it works</Button></div>
        <Card className="max-w-md">
          <div className="flex flex-col gap-4">
            <div data-tour="name"><Input label="Customer name" placeholder="Quantum Solutions Ltd" /></div>
            <div data-tour="email"><Input label="Email" placeholder="accounts@quantum.ng" /></div>
            <div data-tour="save" className="self-end"><Button>Save customer</Button></div>
          </div>
        </Card>
        <Tour steps={steps} open={open} onClose={() => setOpen(false)} />
      </div>
    );
  },
};
