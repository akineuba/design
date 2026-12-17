import type { Meta, StoryObj } from '@storybook/react';
import { Callout } from './Callout';
import { Button } from '../Button/Button';

const meta = { title: 'Components/Feedback/Callout', component: Callout, parameters: { layout: 'padded' }, args: { kind: 'warning', title: '3 employees have no bank details', children: 'They will be skipped until their details are added.' }, argTypes: { kind: { control: 'inline-radio', options: ['info', 'warning', 'danger', 'success'] } } } satisfies Meta<typeof Callout>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-side-panel"><Callout {...a} /></div> };
export const Kinds: Story = { render: () => <div className="flex w-side-panel flex-col gap-2"><Callout kind="info" title="2 timesheets need approval" action={<Button size="sm" variant="tertiary">Review</Button>} /><Callout kind="success" title="Pay run approved" /><Callout kind="danger" title="Bank sync failed">Reconnect GTBank to continue.</Callout></div> };

// Phones (below 768px). UI Rules › Phones.
export const OnAPhone: Story = { name: 'On a phone (action below)', render: () => <Callout kind="danger" title="You’re 240 m outside Lagos HQ" action={<Button size="sm" variant="secondary">Request override</Button>}>Move closer and refresh your location, or ask your manager to approve this check-in.</Callout>, parameters: { viewport: { defaultViewport: 'phone' } } };
