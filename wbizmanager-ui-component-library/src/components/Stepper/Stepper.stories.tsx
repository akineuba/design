import type { Meta, StoryObj } from '@storybook/react';
import { Stepper } from './Stepper';
import { Card } from '../Card/Card';

const meta = { title: 'Components/Data display/Stepper', component: Stepper, parameters: { layout: 'padded' }, args: { steps: [], current: '' } } satisfies Meta<typeof Stepper>;
export default meta;
type Story = StoryObj<typeof meta>;

export const MultiStepForm: Story = { name: 'Multi-step form', render: () => <Card><Stepper current="review" onStepClick={() => {}} steps={[{ id: 'period', label: 'Pay period' }, { id: 'employees', label: 'Employees', meta: '248 included' }, { id: 'review', label: 'Review' }, { id: 'approve', label: 'Approve' }]} /></Card> };
export const RecordStage: Story = { name: 'Record stage', render: () => <Card><Stepper current="finance" steps={[{ id: 'draft', label: 'Draft', meta: 'Ada Okafor · 2 Oct' }, { id: 'hr', label: 'HR approval', meta: 'Kunle Bakare · 3 Oct' }, { id: 'finance', label: 'Finance approval', meta: 'Waiting' }, { id: 'paid', label: 'Paid' }]} /></Card> };
export const Rejected: Story = { render: () => <Card><Stepper current="step2" steps={[{ id: 'applied', label: 'Applied' }, { id: 'step1', label: 'Approval (Step 1)', meta: 'Approved' }, { id: 'step2', label: 'Approval (Step 2)', meta: 'Rejected · 14 Oct', state: 'rejected' }, { id: 'disbursed', label: 'Disbursed' }]} /></Card> };
