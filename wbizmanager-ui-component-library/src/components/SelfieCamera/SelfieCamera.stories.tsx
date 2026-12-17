import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SelfieCamera, type SelfieCameraStep } from './SelfieCamera';
import { SelfieCapture } from '../SelfieCapture/SelfieCapture';

const meta = { title: 'Components/Forms/SelfieCamera', component: SelfieCamera, parameters: { layout: 'fullscreen' } } satisfies Meta<typeof SelfieCamera>;
export default meta;
type Story = StoryObj<typeof meta>;

const at = (step: SelfieCameraStep): Story => ({
  args: { open: true, onClose: () => {}, onUse: () => {}, demo: true, stamp: '09:23 · Lagos HQ', initialStep: step },
  decorators: [(S) => <div className="min-h-[720px]"><S /></div>],
});

export const Starting: Story = at('starting');
export const Live: Story = at('live');
export const Review: Story = at('review');

/** The whole flow: Take selfie → camera → Use photo → the photo on the check-in card. */
export const Flow: Story = {
  args: { open: false, onClose: () => {}, onUse: () => {} },
  render: () => {
    const [open, setOpen] = useState(false);
    const [src, setSrc] = useState<string>();
    return (
      <div className="p-6">
        <SelfieCapture src={src} takenAt="Taken at 09:23" onCapture={() => setOpen(true)} onRetake={() => setOpen(true)} />
        <SelfieCamera open={open} demo stamp="09:23 · Lagos HQ" onClose={() => setOpen(false)} onUse={(s) => { setSrc(s); setOpen(false); }} />
      </div>
    );
  },
};
