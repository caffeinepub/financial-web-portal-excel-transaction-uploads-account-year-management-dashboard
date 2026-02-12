import { useState, useMemo } from 'react';
import { useGetClientDetailedView } from '../../hooks/useAdminClientData';
import AdminLayout from '../../components/admin/AdminLayout';
import DateRangeFilter from '../../components/filters/DateRangeFilter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2, FileDown } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrency } from '../../lib/format';
import { formatTime } from '../../lib/time';
import type { PageView } from '../../App';
import type { Principal } from '@icp-sdk/core/principal';
import type { Transaction, GSTRRecord } from '../../backend';

interface ClientRecordsPageProps {
  clientId: Principal;
  onBack: () => void;
  onNavigate: (page: PageView, clientId?: Principal) => void;
}

export default function ClientRecordsPage({ clientId, onBack, onNavigate }: ClientRecordsPageProps) {
  const { data: clientData, isLoading, error } = useGetClientDetailedView(clientId);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const allTransactions = useMemo(() => {
    if (!clientData) return [];
    return clientData.financialYears.flatMap(fy => fy.transactions);
  }, [clientData]);

  const allGSTRecords = useMemo(() => {
    if (!clientData) return [];
    return clientData.financialYears.flatMap(fy => fy.gstRecords);
  }, [clientData]);

  const filteredTransactions = useMemo(() => {
    if (!startDate || !endDate) return allTransactions;
    const startTime = startDate.getTime() * 1_000_000;
    const endTime = endDate.getTime() * 1_000_000;
    return allTransactions.filter(t => {
      const txTime = Number(t.date);
      return txTime >= startTime && txTime <= endTime;
    });
  }, [allTransactions, startDate, endDate]);

  const filteredGSTRecords = useMemo(() => {
    if (!startDate || !endDate) return allGSTRecords;
    const startTime = startDate.getTime() * 1_000_000;
    const endTime = endDate.getTime() * 1_000_000;
    return allGSTRecords.filter(r => {
      if (!r.date) return true;
      const recordTime = Number(r.date);
      return recordTime >= startTime && recordTime <= endTime;
    });
  }, [allGSTRecords, startDate, endDate]);

  const handleExport = () => {
    onNavigate('admin-global-reports', clientId);
  };

  return (
    <AdminLayout currentPage="admin-client-records" onNavigate={onNavigate}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onBack} className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {clientData?.profile.name || 'Client Records'}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                Principal: {clientId.toString().slice(0, 16)}...
              </p>
            </div>
          </div>
          <Button onClick={handleExport} className="gap-2">
            <FileDown className="h-4 w-4" />
            Export Data
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>
              {error instanceof Error ? error.message : 'Failed to load client data'}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Filter by Date Range</CardTitle>
            <CardDescription>Select a date range to filter transactions and GST records</CardDescription>
          </CardHeader>
          <CardContent>
            <DateRangeFilter
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
            />
          </CardContent>
        </Card>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Tabs defaultValue="transactions" className="space-y-4">
            <TabsList>
              <TabsTrigger value="transactions">
                Transactions ({filteredTransactions.length})
              </TabsTrigger>
              <TabsTrigger value="gst">
                GST Records ({filteredGSTRecords.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="transactions">
              <Card>
                <CardHeader>
                  <CardTitle>Transactions</CardTitle>
                  <CardDescription>
                    All transaction records for this client
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredTransactions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Category</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredTransactions.map((transaction) => (
                          <TableRow key={transaction.id}>
                            <TableCell>{formatTime(transaction.date)}</TableCell>
                            <TableCell>{transaction.description}</TableCell>
                            <TableCell>{transaction.category || '-'}</TableCell>
                            <TableCell>
                              <span className={transaction.transactionType === 'credit' ? 'text-green-600' : 'text-red-600'}>
                                {transaction.transactionType === 'credit' ? 'Receipt' : 'Payment'}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {formatCurrency(transaction.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="gst">
              <Card>
                <CardHeader>
                  <CardTitle>GST Records</CardTitle>
                  <CardDescription>
                    All GST input and output records for this client
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {filteredGSTRecords.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No GST records found
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>GSTIN</TableHead>
                          <TableHead>HSN/SAC</TableHead>
                          <TableHead className="text-right">Taxable Amount</TableHead>
                          <TableHead className="text-right">GST Rate</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredGSTRecords.map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>
                              {record.date ? formatTime(record.date) : '-'}
                            </TableCell>
                            <TableCell>
                              <span className={record.recordType === 'input' ? 'text-blue-600' : 'text-purple-600'}>
                                {record.recordType === 'input' ? 'Input' : 'Output'}
                              </span>
                            </TableCell>
                            <TableCell>{record.gstin || '-'}</TableCell>
                            <TableCell>{record.hsnCode || '-'}</TableCell>
                            <TableCell className="text-right font-mono">
                              {record.taxableAmount !== undefined ? formatCurrency(record.taxableAmount) : '-'}
                            </TableCell>
                            <TableCell className="text-right font-mono">
                              {record.gstRate !== undefined ? `${record.gstRate}%` : '-'}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AdminLayout>
  );
}
