import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile } from '../../hooks/useCurrentUserProfile';
import LoginButton from '../auth/LoginButton';
import ScopeSelector from '../scope/ScopeSelector';
import { navItems } from './NavItems';
import type { PageView } from '../../App';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Heart, ShieldCheck } from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  isAdmin?: boolean;
}

export default function AppLayout({ children, currentPage, onNavigate, isAdmin = false }: AppLayoutProps) {
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();

  const userName = userProfile?.name || 'User';
  const isAdminPage = currentPage.startsWith('admin-');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <h1 className="text-xl font-bold tracking-tight">Financial Portal</h1>
            <Separator orientation="vertical" className="h-6" />
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentPage === item.id ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => onNavigate(item.id)}
                  className="gap-2"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              ))}
              {isAdmin && (
                <>
                  <Separator orientation="vertical" className="h-6 mx-2" />
                  <Button
                    variant={isAdminPage ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => onNavigate('admin-client-overview')}
                    className="gap-2"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin Portal
                  </Button>
                </>
              )}
            </nav>
          </div>
          <div className="flex items-center gap-4">
            {identity && (
              <>
                <span className="hidden sm:inline text-sm text-muted-foreground">
                  Welcome, <span className="font-medium text-foreground">{userName}</span>
                </span>
                <Separator orientation="vertical" className="h-6" />
              </>
            )}
            <LoginButton />
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="md:hidden border-b bg-muted/30">
        <div className="container px-4 py-2">
          <div className="flex gap-1 overflow-x-auto">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant={currentPage === item.id ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => onNavigate(item.id)}
                className="gap-2 whitespace-nowrap"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Button>
            ))}
            {isAdmin && (
              <Button
                variant={isAdminPage ? 'secondary' : 'ghost'}
                size="sm"
                onClick={() => onNavigate('admin-client-overview')}
                className="gap-2 whitespace-nowrap"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Scope Selector - only show for non-admin pages */}
      {identity && !isAdminPage && (
        <div className="border-b bg-muted/20">
          <div className="container px-4 py-3">
            <ScopeSelector />
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 container px-4 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 py-6 mt-auto">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-2">
            © {new Date().getFullYear()} Financial Portal. Built with{' '}
            <Heart className="h-4 w-4 text-red-500 fill-red-500" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'financial-portal'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
