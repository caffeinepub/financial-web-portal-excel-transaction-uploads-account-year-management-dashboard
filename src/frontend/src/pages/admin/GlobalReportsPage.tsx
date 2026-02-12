import { useState } from 'react';
import { useGetAllClientOverviews } from '../../hooks/useAdminClientData';
import AdminLayout from '../../components/admin/AdminLayout';
import AdminExportPanel from '../../components/admin/AdminExportPanel';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { PageView } from '../../App';

interface GlobalReportsPageProps {
  onNavigate: (page: PageView) => void;
}

export default function GlobalReportsPage({ onNavigate }: GlobalReportsPageProps) {
  const { data: clients = [], isLoading, error } = useGetAllClientOverviews();

  return (
    <AdminLayout currentPage="admin-global-reports" onNavigate={onNavigate}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Global Reports</h1>
          <p className="text-muted-foreground mt-2">
            Generate Excel exports for client financial data
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              {error instanceof Error ? error.message : 'Failed to load clients'}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Export Client Data</CardTitle>
            <CardDescription>
              Select a client and date range to generate Excel reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AdminExportPanel clients={clients} isLoadingClients={isLoading} />
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
