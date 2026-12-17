import type { Meta, StoryObj } from '@storybook/react';
import { NavMenu } from './NavMenu';
import { AppNavMenu } from './AppNavMenu';
import { appMenu, appFooterMenu } from '../../navigation/menu';

const meta = {
  title: 'Components/Shell/NavMenu',
  component: NavMenu,
  parameters: { layout: 'fullscreen' },
  args: { modules: [], activeModule: '' },
} satisfies Meta<typeof NavMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

const Frame = ({ page, collapsed }: { page: string; collapsed?: boolean }) => (
  <div className="h-screen bg-surface-page"><AppNavMenu menu={appMenu} footerMenu={appFooterMenu} page={page} defaultCollapsed={collapsed} /></div>
);

/** The full menu. Click a module to see its pages; pages with › open their sub-pages. Press / to find a page. */
export const FullMenu: Story = { name: 'Full menu (HR)', render: () => <Frame page="human-resources/employee-records" /> };
/** A page with sub-pages opens them in the section panel, with a back link to the module. */
export const SubPages: Story = { name: 'Sub-pages (Payroll Management)', render: () => <Frame page="human-resources/payroll-management/payroll-runs" /> };
export const Accounting: Story = { render: () => <Frame page="accounting/chart-of-accounts" /> };
export const Settings: Story = { name: 'Settings (footer module)', render: () => <Frame page="settings/posting-settings/vat-posting-setup" /> };
/** 72px rail. Clicking a module opens its pages as a flyout beside the rail. */
export const Collapsed: Story = { render: () => <Frame page="sales/invoices" collapsed /> };
