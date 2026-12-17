import type { Meta, StoryObj } from '@storybook/react';
import { EmptyState } from './EmptyState';
import { Button } from '../Button/Button';
import { PlusIcon, SearchIcon } from '../../icons';

const meta = { title: 'Components/Feedback/EmptyState', component: EmptyState, args: { title: 'No invoices yet', description: 'Create your first invoice to start tracking what customers owe.' } } satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NothingYet: Story = { args: { action: <Button leadingIcon={<PlusIcon />}>New invoice</Button> } };
export const NoResults: Story = { args: { icon: <SearchIcon />, title: 'No results for “Ade”', description: 'Try another name or clear the filters.', action: <Button variant="tertiary">Clear filters</Button> } };
