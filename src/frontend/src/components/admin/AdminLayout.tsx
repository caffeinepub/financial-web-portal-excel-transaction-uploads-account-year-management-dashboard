import { ReactNode } from 'react';
import { Users, FileText, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { PageView } from '../../App';

interface AdminLayoutProps {
  children: ReactNode;
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
}

const adminNavItems = [
  { id: 'admin-client-overview' as PageView, label: 'Client Overview', icon: Users },
  { id: 'admin-global-reports' as PageView, label: 'Global Reports', icon: BarChart3 },
];

export default function AdminLayout({ children, currentPage, onNavigate }: AdminLayoutProps) {
  return (
    <div className="flex gap-6">
      {/* Sidebar */}
      <aside className="w-64 flex-shrink-0">
        <div className="sticky top-24 space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-2 px-3">Admin Portal</h2>
            <Separator className="mb-3" />
          </div>
          <nav className="space-y-1">
            {adminNavItems.map((item) => (
              <Button
                key={item.id}
                variant={currentPage === item.id ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-2"
                onClick={() => onNavigate(item.id)}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0">
        {children}
      </div>
    </div>
  );
}
