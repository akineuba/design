import type { Meta, StoryObj } from '@storybook/react';
import { DocumentTile } from './DocumentTile';

const meta = { title: 'Components/Data display/DocumentTile', component: DocumentTile, parameters: { layout: 'padded' }, args: { name: 'Employment contract.pdf', meta: 'PDF · 240 KB · 3 Feb 2021' } } satisfies Meta<typeof DocumentTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-popover"><DocumentTile {...a} /></div> };
