import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { NavMenu } from './NavMenu';
import { MODULES, FOOTER_MODULES, SECTIONS } from '../../sample-screens/shell';

const meta = { title: 'Components/Shell/NavMenu', component: NavMenu, parameters: { layout: 'fullscreen' }, args: { modules: MODULES, activeModule: 'hr' } } satisfies Meta<typeof NavMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

function Demo({ collapsed: c = false }: { collapsed?: boolean }) {
  const [mod, setMod] = useState('hr');
  const [page, setPage] = useState('employees');
  const [collapsed, setCollapsed] = useState(c);
  const section = mod === 'hr' && page === 'payroll' ? SECTIONS.payroll : SECTIONS[mod] ?? SECTIONS.hr;
  return <div className="h-screen"><NavMenu modules={MODULES} footerModules={FOOTER_MODULES} activeModule={mod} onModuleChange={(m) => { setMod(m); setPage('overview'); }} section={section} activePage={page} onPageChange={setPage} onBack={() => setPage('employees')} collapsed={collapsed} onCollapsedChange={setCollapsed} /></div>;
}
export const Expanded: Story = { render: () => <Demo /> };
export const Collapsed: Story = { render: () => <Demo collapsed /> };
