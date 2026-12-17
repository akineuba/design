import type { Meta, StoryObj } from '@storybook/react';
import { RingProgress } from './RingProgress';
import { Card } from '../Card/Card';
import { ClockIcon } from '../../icons';

const meta = { title: 'Components/Data display/RingProgress', component: RingProgress, parameters: { layout: 'padded' }, args: { value: 72 } } satisfies Meta<typeof RingProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sizes: Story = { render: () => <div className="flex items-center gap-8"><RingProgress value={72} aria-label="Hours today" /><RingProgress size="lg" value={85} icon={<ClockIcon />} aria-label="Hours today" /></div> };

/** The usual layout: the ring on the left, the figure and a caption on the right. */
export const InACard: Story = {
  name: 'In a card',
  render: () => (
    <Card className="w-[420px]">
      <div className="flex items-center gap-6 py-2">
        <RingProgress size="lg" value={6.4} max={8} icon={<ClockIcon />} aria-label="Hours checked in today" />
        <div>
          <p className="text-base text-fg-muted">Hours checked in today</p>
          <p className="mt-1 text-[34px] font-semibold leading-none tracking-tight text-fg tabular-nums">6h 24m <span className="text-lg font-medium text-fg-muted">of 8h</span></p>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-fg-muted"><span className="size-dot rounded-full bg-green-fill" />On the clock · since 08:47</p>
        </div>
      </div>
    </Card>
  ),
};
