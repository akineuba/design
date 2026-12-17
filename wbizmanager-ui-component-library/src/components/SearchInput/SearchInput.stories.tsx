import type { Meta, StoryObj } from '@storybook/react';
import { SearchInput } from './SearchInput';

const meta = { title: 'Components/Forms/SearchInput', component: SearchInput, args: { placeholder: 'Search invoices', variant: 'toolbar' }, argTypes: { variant: { control: 'inline-radio', options: ['toolbar', 'bar', 'menu'] } } } satisfies Meta<typeof SearchInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Toolbar: Story = {};
export const TopBar: Story = { args: { variant: 'bar', placeholder: 'Search anything', shortcut: '⌘K' } };
