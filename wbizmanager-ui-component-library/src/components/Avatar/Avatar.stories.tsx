import type { Meta, StoryObj } from '@storybook/react';
import { Avatar, AvatarLabel } from './Avatar';

const meta = {
  title: 'Components/Data display/Avatar',
  component: Avatar,
  args: { name: 'Tobi Adeyemi', size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: ['xs', 'sm', 'md', 'lg', 'xl'] }, color: { control: 'select', options: [undefined, 'sky', 'violet', 'red', 'green', 'amber', 'pink', 'blue', 'neutral'] } },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Colours: Story = { render: () => <div className="flex gap-2">{(['sky', 'violet', 'red', 'green', 'amber', 'pink', 'blue', 'neutral'] as const).map((c) => <Avatar key={c} name={c + ' Person'} color={c} />)}</div> };
export const Sizes: Story = { render: () => <div className="flex items-center gap-2">{(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => <Avatar key={s} name="Chioma Eze" size={s} />)}</div> };
export const WithLabel: Story = { render: () => <AvatarLabel name="Tobi Adeyemi" meta="Engineering" /> };
