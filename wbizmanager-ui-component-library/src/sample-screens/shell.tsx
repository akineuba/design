import { useState, type ReactNode } from 'react';
import { AppShell } from '../components/AppShell/AppShell';
import { NavMenu, type NavModule, type NavSection } from '../components/NavMenu/NavMenu';
import { TopBar, type Crumb } from '../components/TopBar/TopBar';
import { UserMenu } from '../components/UserMenu/UserMenu';
import { NotificationsPanel, type NotificationItem } from '../components/NotificationsPanel/NotificationsPanel';
import { Avatar } from '../components/Avatar/Avatar';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { Button } from '../components/Button/Button';
import {
  BagIcon, BookIcon, BoxIcon, BoxesIcon, BuildingIcon, CalculatorIcon, CartIcon, ClipboardCheckIcon, FileChartIcon, HelpIcon, HomeIcon,
  ProfileIcon, SettingIcon, UserIcon, WalletIcon,
} from '../icons';
import { useTheme, setTheme } from '../../.storybook/theme';

export const MODULES: NavModule[] = [
  { id: 'home', label: 'Home', icon: <HomeIcon /> },
  { id: 'approvals', label: 'Approvals', icon: <ClipboardCheckIcon /> },
  { id: 'accounts', label: 'Accounts', icon: <CalculatorIcon /> },
  { id: 'sales', label: 'Sales', icon: <CartIcon /> },
  { id: 'purchases', label: 'Purchases', icon: <BagIcon /> },
  { id: 'reports', label: 'Reports', icon: <FileChartIcon /> },
  { id: 'inventory', label: 'Inventory', icon: <BoxIcon /> },
  { id: 'projects', label: 'Projects', icon: <BoxesIcon /> },
  { id: 'commercial', label: 'Commercial', icon: <BuildingIcon /> },
  { id: 'hr', label: 'HR', icon: <ProfileIcon /> },
];

export const FOOTER_MODULES: NavModule[] = [
  { id: 'settings', label: 'Settings', icon: <SettingIcon /> },
  { id: 'help', label: 'Help', icon: <HelpIcon /> },
];

export const SECTIONS: Record<string, NavSection> = {
  hr: { title: 'Human Resources', pages: ['Overview', 'Employees', 'Attendance', 'Timesheets', 'Leave', 'Payroll', 'Performance', 'Recruitment', 'Training'].map((l) => ({ id: l.toLowerCase(), label: l, hasChildren: l === 'Payroll' || l === 'Recruitment' })) },
  payroll: { back: 'Human Resources', title: 'Payroll', pages: ['Dashboard', 'Pay runs', 'Payslips', 'Salary structures', 'Deductions', 'Payroll settings'].map((l) => ({ id: l.toLowerCase(), label: l })) },
  sales: { title: 'Sales', pages: ['Overview', 'Customers', 'Quotes', 'Sales orders', 'Invoices', 'Receive payment', 'Credit notes', 'Sales reports'].map((l) => ({ id: l.toLowerCase(), label: l })) },
  accounts: { title: 'Accounts', pages: ['Overview', 'Chart of accounts', 'Journals', 'Bank accounts', 'Bank reconciliation', 'Fixed assets', 'Budgets', 'Tax'].map((l) => ({ id: l.toLowerCase(), label: l })) },
};

const notifications: NotificationItem[] = [
  { id: '1', leading: <Avatar name="Tobi Adeyemi" size="md" />, text: <><b>Tobi Adeyemi</b> requested <b>3 days annual leave</b> (21–23 Oct)</>, time: '5m ago', module: 'Leave', unread: true, actions: <><Button size="sm" variant="secondary">Decline</Button><Button size="sm">Approve</Button></> },
  { id: '2', leading: <IconBadge icon={<WalletIcon />} tone="green" shape="round" />, text: <>October pay run <b>PR-2024-10</b> was approved</>, time: '1h ago', module: 'Payroll', unread: true },
  { id: '3', leading: <Avatar name="Chioma Eze" size="md" />, text: <><b>Chioma Eze</b> paid invoice <b>INV-0418</b> (₦1.2M)</>, time: 'Yesterday', module: 'Sales' },
  { id: '4', leading: <IconBadge icon={<BookIcon />} tone="amber" shape="round" />, text: <>12 bank transactions need matching in <b>GTBank ••4821</b></>, time: '2d ago', module: 'Accounts' },
];

export const userMenu = (
  <UserMenu
    name="Ada Okafor"
    email="ada.okafor@wbiz.app"
    role="Admin"
    company="Wragby Solutions"
    items={[{ label: 'My profile', icon: <UserIcon /> }, { label: 'Account settings', icon: <SettingIcon /> }, { label: 'Help centre', icon: <HelpIcon /> }]}
  />
);
export const notificationsPanel = <NotificationsPanel items={notifications} onViewAll={() => {}} />;

export interface ScreenProps {
  module: string;
  section: keyof typeof SECTIONS;
  page: string;
  crumbs: Crumb[];
  search?: string;
  children: ReactNode;
}

/** Wraps a sample screen in the real shell. ?collapsed in the story args collapses the menu. */
export function Screen({ module, section, page, crumbs, search, children, collapsed: start = false }: ScreenProps & { collapsed?: boolean }) {
  const [collapsed, setCollapsed] = useState(start);
  const theme = useTheme();
  return (
    <AppShell
      nav={
        <NavMenu
          modules={MODULES}
          footerModules={FOOTER_MODULES}
          activeModule={module}
          section={SECTIONS[section]}
          activePage={page}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      }
      topBar={
        <TopBar
          breadcrumb={crumbs}
          user={{ name: 'Ada Okafor', role: 'Admin' }}
          hasUnread
          theme={theme}
          onThemeToggle={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          searchPlaceholder={search}
          notifications={notificationsPanel}
          userMenu={userMenu}
        />
      }
    >
      {children}
    </AppShell>
  );
}
