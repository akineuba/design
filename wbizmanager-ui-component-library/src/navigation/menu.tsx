// The full wBizManager menu, carried over from the previous library's navigation reference.
// Modules (rail) have icons; pages and sub-pages are text only (the section panel has no icons).
import type { ReactNode } from 'react';
import {
  BagIcon, BoxIcon, BoxesIcon, BuildingIcon, CalculatorIcon, CartIcon, ClipboardCheckIcon, FileChartIcon, HelpIcon, HomeIcon,
  ProfileIcon, SettingIcon,
} from '../icons';

export interface MenuNode {
  id: string;
  label: string;
  /** Rail label for modules with long names ("HR", "Accounts"). */
  shortLabel?: string;
  /** Modules only. */
  icon?: ReactNode;
  children?: MenuNode[];
}

type Spec = string | [label: string, children: Spec[]];
type ModuleSpec = [label: string, icon: ReactNode, children: Spec[], shortLabel?: string];

const slug = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

const page = (spec: Spec, parent: string): MenuNode => {
  const [label, children] = typeof spec === 'string' ? [spec, undefined] : spec;
  const id = `${parent}/${slug(label)}`;
  return { id, label, children: children?.map((c) => page(c, id)) };
};
const mod = ([label, icon, children, shortLabel]: ModuleSpec): MenuNode => {
  const id = slug(label);
  return { id, label, shortLabel, icon, children: children.length ? children.map((c) => page(c, id)) : undefined };
};

const main: ModuleSpec[] = [
  // Home: the person's own pages (self-service). The section panel also lists Starred and Recent pages.
  ['Home', <HomeIcon />, ['Dashboard', 'My Attendance', 'My Timesheets', 'My Leave', 'My Payslips', 'My Requests']],
  ['Approvals', <ClipboardCheckIcon />, ['Inbox', 'Sent', 'History']],
  ['Accounting', <CalculatorIcon />, [
    'Overview', 'Chart of Accounts', 'Journal', 'Journal Templates',
    ['Fixed Assets', ['Asset Category', 'Asset', 'Asset Lines', 'Revaluation', 'Disposal', 'Posting Groups']],
    'Budgets', 'Bank Reconciliation', 'Period Closing', 'Approvals',
  ], 'Accounts'],
  ['Sales', <CartIcon />, ['Overview', 'Invoices', 'Customers', 'Credit Notes', 'Receive Payment']],
  ['Purchases', <BagIcon />, ['Bills', 'Recurring Bills', 'Debit Notes', 'Vendors', 'GRN', 'Bills Settlement', ['Procurement', ['RFQs']]]],
  ['Reports', <FileChartIcon />, [
    'General Ledger', 'Trial Balance', 'Statement of Profit or Loss', 'Statement of Financial Position',
    'Customer Aging', 'Vendor Aging', 'Asset Report', 'Disposal Report',
  ]],
  ['Inventory', <BoxIcon />, [
    'Items', 'Stock Update', 'Item Journal', 'Transfers', 'Stock Count', 'Item Ledger Entries', 'Cost Layers', 'Inventory Inquiry',
    'Inventory Reports', 'Barcode Scanning', 'Movement Monitoring', 'Requisitions', 'Labels', 'Printing', 'Devices',
  ]],
  ['Projects', <BoxesIcon />, ['Portfolio Management', 'Project', 'WBS Template', 'Quotation', 'Profitability', 'Project Reports', 'Manufacturing']],
  ['Commercial', <BuildingIcon />, ['Dashboard', 'Tender Register', 'My Tasks', 'Clients', 'Documents', 'Admin']],
  ['Human Resources', <ProfileIcon />, [
    'Overview',
    ['Recruitment Management', ['Dashboard', 'Job Descriptions', 'JD Approvals', 'Manpower Requisitions', 'Manpower Approvals', 'Job Postings', 'Careers Site', 'Candidates', 'Interviews', 'Background Checks', 'Reports & Analytics']],
    'Employee Records', 'Onboarding Management', 'Attendance Management', 'Timesheets', 'Performance Management',
    ['Payroll Management', ['Dashboard', 'Salary Setup', 'Salary Additions', 'Salary Deductions', 'Flexible Deductions', 'Recurring Benefits', 'Tax Config', 'Payroll Runs', 'Inclusions & Exclusions', 'Pending Payrolls']],
    ['Loan Management', ['Dashboard', 'Applications', 'Approvals (Step 1)', 'Approvals (Step 2)', 'Apply for Loan', 'My Loans', 'Loan Types', 'Disbursements', 'History', 'Reports']],
    ['Expense Management', ['Dashboard', 'New Claim', 'New Requisition', 'My Expenses', 'My Advances', 'Team Expenses', 'Approval Inbox', 'Finance Workspace', 'Policies', 'Settings', 'Reports']],
    ['Training Management', ['Dashboard', 'Programs', 'Budgets', 'Trainings', 'Providers', 'Requests', 'My Trainings', 'Reports & Compliance']],
    ['Learning Management', ['Dashboard', 'Catalog', 'My Learning']],
  ], 'HR'],
];

const footer: ModuleSpec[] = [
  ['Settings', <SettingIcon />, [
    'Admin Center', 'Company Profile', 'Document Templates',
    ['Approval Settings', ['Dashboard', 'Approval Tracking', 'Audit Log', 'Approval Workflow', 'Approver Profiles', 'Module Settings', 'Services']],
    ['Posting Settings', ['Inventory Posting Groups', 'Customer Posting Groups', 'Vendor Posting Groups', 'Project Posting Groups', 'Inventory Posting Setup', 'VAT Posting Setup', 'Posting Groups Setup']],
    'Currency Setup', 'Dimension Setup', 'Default Account', 'Taxes', 'Credit Note Reasons', 'Inventory Settings', 'Opening Balance',
    ['HR Settings', ['Configuration', 'Public Holidays']],
    'Master Data', 'Project Settings', 'Budget Enforcement', 'Markup Settings', 'Number Series', 'Receipt Settings', 'Invoice Reminders',
    'Reminder Policies', 'Schedule Policies',
  ]],
  ['Help & Support', <HelpIcon />, ['Help Center', 'FAQs', 'Knowledge Base'], 'Help'],
];

/** Main modules, top of the rail. */
export const appMenu: MenuNode[] = main.map(mod);
/** Settings and Help, pinned to the bottom of the rail. */
export const appFooterMenu: MenuNode[] = footer.map(mod);

/** Finds a node by id anywhere in the tree. */
export function findNode(nodes: MenuNode[], id: string): MenuNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    const hit = n.children && findNode(n.children, id);
    if (hit) return hit;
  }
  return undefined;
}

/** Every page (leaf) with its trail of parent labels, for "Find in menu". */
export function flattenMenu(nodes: MenuNode[], trail: string[] = []): { id: string; label: string; path: string[] }[] {
  return nodes.flatMap((n) =>
    n.children ? flattenMenu(n.children, [...trail, n.label]) : [{ id: n.id, label: n.label, path: trail }],
  );
}
