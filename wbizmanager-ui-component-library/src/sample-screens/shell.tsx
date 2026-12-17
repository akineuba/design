import { useState, type ReactNode } from 'react';
import { AppShell } from '../components/AppShell/AppShell';
import { AppNavMenu } from '../components/NavMenu/AppNavMenu';
import { appMenu, appFooterMenu } from '../navigation/menu';
import { TopBar, type Crumb } from '../components/TopBar/TopBar';
import { UserMenu } from '../components/UserMenu/UserMenu';
import { NotificationsPanel, type NotificationItem } from '../components/NotificationsPanel/NotificationsPanel';
import { Avatar } from '../components/Avatar/Avatar';
import { IconBadge } from '../components/IconBadge/IconBadge';
import { Button } from '../components/Button/Button';
import {
  BookIcon, HelpIcon, SettingIcon, UserIcon, WalletIcon,
} from '../icons';
import { useTheme, setTheme } from '../../.storybook/theme';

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

/** Story parameters that open a story in the Phone viewport (390 × 844). See UI Rules › Phones. */
export const onPhone = { viewport: { defaultViewport: 'phone' } };

export interface ScreenProps {
  /** Menu id of the page ("sales/invoices"); opens its module and parent in the menu. */
  page: string;
  crumbs: Crumb[];
  search?: string;
  /** Called with the page id when a page is picked from the menu (interactive sample screens). */
  onNavigate?: (id: string) => void;
  children: ReactNode;
}

/** Wraps a sample screen in the real shell. ?collapsed in the story args collapses the menu. */
export function Screen({ page, crumbs, search, onNavigate, children, collapsed: start = false }: ScreenProps & { collapsed?: boolean }) {
  const [collapsed, setCollapsed] = useState(start);
  const theme = useTheme();
  return (
    <AppShell
      nav={
        <AppNavMenu
          menu={appMenu}
          footerMenu={appFooterMenu}
          page={page}
          onNavigate={onNavigate}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          defaultStarred={['sales/invoices', 'human-resources/payroll-management/payroll-runs']}
          defaultRecent={[page, 'accounting/bank-reconciliation', 'human-resources/timesheets']}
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
