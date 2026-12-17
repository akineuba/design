import type { Meta, StoryObj } from '@storybook/react';
import { FileUpload } from './FileUpload';

const meta = { title: 'Components/Forms/FileUpload', component: FileUpload, parameters: { layout: 'padded' }, args: { label: 'Receipt' } } satisfies Meta<typeof FileUpload>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="w-side-panel"><FileUpload {...a} /></div> };
