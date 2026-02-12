import { useState } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useCurrentUserProfile';
import { useGetCallerUserRole } from './hooks/useAdminAccess';
import AppLayout from './components/layout/AppLayout';
import ProfileSetupDialog from './components/profile/ProfileSetupDialog';
import AuthGate from './components/auth/AuthGate';
import OverviewPage from './pages/overview/OverviewPage';
import TransactionsUploadPage from './pages/transactions/TransactionsUploadPage';
import FinancialYearsPage from './pages/setup/FinancialYearsPage';
import BankAccountsPage from './pages/setup/BankAccountsPage';
import ReceiptsDashboardPage from './pages/dashboards/ReceiptsDashboardPage';
import PaymentsDashboardPage from './pages/dashboards/PaymentsDashboardPage';
import GSTPage from './pages/gst/GSTPage';
import ClientOverviewPage from './pages/admin/ClientOverviewPage';
import ClientRecordsPage from './pages/admin/ClientRecordsPage';
import GlobalReportsPage from './pages/admin/GlobalReportsPage';
import AccessDeniedScreen from './components/admin/AccessDeniedScreen';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import type { Principal } from '@icp-sdk/core/principal';

export type PageView = 
  | 'overview'
  | 'transactions'
  | 'financial-years'
  | 'bank-accounts'
  | 'receipts-dashboard'
  | 'payments-dashboard'
  | 'gst'
  | 'admin-client-overview'
  | 'admin-client-records'
  | 'admin-global-reports';

export default function App() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: userRole, isLoading: roleLoading } = useGetCallerUserRole();
  const [currentPage, setCurrentPage] = useState<PageView>('overview');
  const [selectedClientId, setSelectedClientId] = useState<Principal | null>(null);

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;
  const isAdmin = userRole === 'admin';

  const isAdminPage = currentPage.startsWith('admin-');

  const handleNavigate = (page: PageView, clientId?: Principal) => {
    setCurrentPage(page);
    if (clientId) {
      setSelectedClientId(clientId);
    }
  };

  const renderPage = () => {
    // Check admin access for admin pages
    if (isAdminPage && !roleLoading && !isAdmin) {
      return <AccessDeniedScreen onBack={() => setCurrentPage('overview')} />;
    }

    switch (currentPage) {
      case 'overview':
        return <OverviewPage />;
      case 'transactions':
        return <TransactionsUploadPage />;
      case 'financial-years':
        return <FinancialYearsPage />;
      case 'bank-accounts':
        return <BankAccountsPage />;
      case 'receipts-dashboard':
        return <ReceiptsDashboardPage />;
      case 'payments-dashboard':
        return <PaymentsDashboardPage />;
      case 'gst':
        return <GSTPage />;
      case 'admin-client-overview':
        return <ClientOverviewPage onNavigate={handleNavigate} />;
      case 'admin-client-records':
        return selectedClientId ? (
          <ClientRecordsPage 
            clientId={selectedClientId} 
            onBack={() => setCurrentPage('admin-client-overview')}
            onNavigate={handleNavigate}
          />
        ) : (
          <ClientOverviewPage onNavigate={handleNavigate} />
        );
      case 'admin-global-reports':
        return <GlobalReportsPage onNavigate={handleNavigate} />;
      default:
        return <OverviewPage />;
    }
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthGate>
        <AppLayout 
          currentPage={currentPage} 
          onNavigate={handleNavigate}
          isAdmin={isAdmin}
        >
          {renderPage()}
        </AppLayout>
        {showProfileSetup && <ProfileSetupDialog />}
      </AuthGate>
      <Toaster />
    </ThemeProvider>
  );
}
