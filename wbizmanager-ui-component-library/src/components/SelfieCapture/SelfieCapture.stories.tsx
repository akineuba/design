import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { SelfieCapture } from './SelfieCapture';

const meta = { title: 'Components/Forms/SelfieCapture', component: SelfieCapture, parameters: { layout: 'padded' } } satisfies Meta<typeof SelfieCapture>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Taken: Story = { args: { src: 'demo', takenAt: 'Taken at 08:46' } };
export const Interactive: Story = {
  render: () => {
    const [src, setSrc] = useState<string | undefined>();
    return <SelfieCapture src={src} takenAt="Taken just now" onCapture={() => setSrc('demo')} onRetake={() => setSrc(undefined)} />;
  },
};
