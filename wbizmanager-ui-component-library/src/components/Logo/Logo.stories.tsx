import type { Meta, StoryObj } from '@storybook/react';
import { Logo } from './Logo';

const meta = { title: 'Components/Shell/Logo', component: Logo, argTypes: { variant: { control: 'inline-radio', options: ['full', 'mark'] } } } satisfies Meta<typeof Logo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {};
export const Mark: Story = { args: { variant: 'mark' } };
