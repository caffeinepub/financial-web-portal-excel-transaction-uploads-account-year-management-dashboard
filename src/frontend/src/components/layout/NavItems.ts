import { LayoutDashboard, Upload, Calendar, Building2, TrendingUp, TrendingDown, FileText } from 'lucide-react';
import type { PageView } from '../../App';

export interface NavItem {
  id: PageView;
  label: string;
  icon: any;
}

export const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Upload Transactions', icon: Upload },
  { id: 'financial-years', label: 'Financial Years', icon: Calendar },
  { id: 'bank-accounts', label: 'Bank Accounts', icon: Building2 },
  { id: 'receipts-dashboard', label: 'Receipts', icon: TrendingUp },
  { id: 'payments-dashboard', label: 'Payments', icon: TrendingDown },
  { id: 'gst', label: 'GST', icon: FileText },
];
