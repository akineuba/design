import type { Meta, StoryObj } from '@storybook/react';
import { PageHeader } from './PageHeader';
import { Button } from '../Button/Button';
import { PlusIcon, DownloadIcon } from '../../icons';

const meta = { title: 'Components/Layout/PageHeader', component: PageHeader, parameters: { layout: 'padded' }, args: { title: 'Invoices', description: "Bill customers and track what you're owed" } } satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { actions: <><Button variant="secondary" leadingIcon={<DownloadIcon />}>Import</Button><Button leadingIcon={<PlusIcon />}>New invoice</Button></> } };
