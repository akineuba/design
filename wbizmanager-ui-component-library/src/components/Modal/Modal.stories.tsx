import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Modal } from './Modal';
import { Button } from '../Button/Button';
import { Input } from '../Input/Input';
import { TrashIcon, TickCircleIcon } from '../../icons';

const meta = { title: 'Components/Overlays/Modal', component: Modal, parameters: { layout: 'fullscreen', docs: { story: { inline: false, height: '460px' } } }, args: { open: true, onClose: () => {}, title: 'Add customer' } } satisfies Meta<typeof Modal>;
export default meta;
type Story = StoryObj<typeof meta>;

export const QuickAdd: Story = { render: () => { const [o, s] = useState(true); return <div className="h-screen p-6"><Button onClick={() => s(true)}>Open</Button><Modal open={o} onClose={() => s(false)} title="Add customer" description="You can add more details later." footer={<><Button variant="destructive" onClick={() => s(false)}>Cancel</Button><Button leadingIcon={<TickCircleIcon />}>Save customer</Button></>}><div className="flex flex-col gap-3"><Input label="Customer name" required /><Input label="Email" type="email" /></div></Modal></div>; } };
export const Confirm: Story = { name: 'Confirm a destructive action', render: () => { const [o, s] = useState(true); return <div className="h-screen p-6"><Button onClick={() => s(true)}>Open</Button><Modal open={o} onClose={() => s(false)} title="Void INV-0402?" description="The invoice stays in your records as void. This can't be undone." footer={<><Button variant="secondary" onClick={() => s(false)}>Keep invoice</Button><Button variant="destructive" leadingIcon={<TrashIcon />}>Void invoice</Button></>} /></div>; } };
