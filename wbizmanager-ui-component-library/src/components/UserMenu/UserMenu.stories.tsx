import type { Meta, StoryObj } from '@storybook/react';
import { UserMenu } from './UserMenu';
import { UserIcon, SettingIcon, HelpIcon } from '../../icons';

const meta = { title: 'Components/Shell/UserMenu', component: UserMenu, args: { name: 'Ada Okafor', email: 'ada.okafor@wbiz.app', role: 'Admin', company: 'Wragby Solutions', items: [{ label: 'My profile', icon: <UserIcon /> }, { label: 'Account settings', icon: <SettingIcon /> }, { label: 'Help centre', icon: <HelpIcon /> }] } } satisfies Meta<typeof UserMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
