import { useState } from 'react';
import { useGetAllClientOverviews } from '../../hooks/useAdminClientData';
import AdminLayout from '../../components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Eye, FileDown, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { PageView } from '../../App';
import type { Principal } from '@icp-sdk/core/principal';

interface ClientOverviewPageProps {
  onNavigate: (page: PageView, clientId?: Principal) => void;
}

export default function ClientOverviewPage({ onNavigate }: ClientOverviewPageProps) {
  const { data: clients = [], isLoading, error } = useGetAllClientOverviews();

  const handleViewRecords = (clientId: Principal) => {
    onNavigate('admin-client-records', clientId);
  };

  const handleExport = (clientId: Principal) => {
    onNavigate('admin-global-reports', clientId);
  };

  return (
    <AdminLayout currentPage="admin-client-overview" onNavigate={onNavigate}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Client Overview</h1>
          <p className="text-muted-foreground mt-2">
            View and manage all registered clients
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
            <CardTitle>All Clients</CardTitle>
            <CardDescription>
              {clients.length} registered client{clients.length !== 1 ? 's' : ''}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : clients.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No clients found
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client Name</TableHead>
                    <TableHead>Principal ID</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id.toString()}>
                      <TableCell className="font-medium">{client.profile.name}</TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {client.id.toString().slice(0, 12)}...
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewRecords(client.id)}
                          className="gap-2"
                        >
                          <Eye className="h-4 w-4" />
                          View Records
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleExport(client.id)}
                          className="gap-2"
                        >
                          <FileDown className="h-4 w-4" />
                          Export
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
