import type { Meta, StoryObj } from '@storybook/react';
import { IconBadge } from './IconBadge';
import { WalletIcon, PlaneIcon, ReceiptIcon, UsersIcon, BankIcon, WarningIcon } from '../../icons';

const meta = { title: 'Components/Data display/IconBadge', component: IconBadge, args: { icon: <WalletIcon />, tone: 'brand' }, argTypes: { tone: { control: 'inline-radio', options: ['brand', 'green', 'amber', 'rose', 'violet', 'sky', 'grey'] }, icon: { control: false } } } satisfies Meta<typeof IconBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tones: Story = { render: () => <div className="flex gap-2"><IconBadge icon={<WalletIcon />} /><IconBadge icon={<BankIcon />} tone="green" /><IconBadge icon={<ReceiptIcon />} tone="amber" /><IconBadge icon={<WarningIcon />} tone="rose" /><IconBadge icon={<UsersIcon />} tone="violet" /><IconBadge icon={<PlaneIcon />} tone="sky" /><IconBadge icon={<PlaneIcon />} tone="sky" shape="round" /><IconBadge icon={<ReceiptIcon />} size="lg" /></div> };
