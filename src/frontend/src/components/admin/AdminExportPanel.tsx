import { useState } from 'react';
import { useGetClientDetailedView } from '../../hooks/useAdminClientData';
import ClientSelector from './ClientSelector';
import DateRangeFilter from '../filters/DateRangeFilter';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { FileSpreadsheet, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { generateReceiptPaymentExcel } from '../../lib/excel/admin/receiptPaymentExport';
import { generateGSTExcel } from '../../lib/excel/admin/gstExport';
import type { ClientSummary } from '../../backend';
import type { Principal } from '@icp-sdk/core/principal';

interface AdminExportPanelProps {
  clients: ClientSummary[];
  isLoadingClients: boolean;
  preselectedClientId?: Principal;
}

export default function AdminExportPanel({ 
  clients, 
  isLoadingClients,
  preselectedClientId 
}: AdminExportPanelProps) {
  const [selectedClientId, setSelectedClientId] = useState<Principal | null>(preselectedClientId || null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const { data: clientData } = useGetClientDetailedView(selectedClientId);

  const canExport = selectedClientId && startDate && endDate;

  const handleReceiptPaymentExport = async () => {
    if (!canExport || !clientData) {
      toast.error('Please select a client and date range');
      return;
    }

    setIsExporting(true);
    try {
      const result = await generateReceiptPaymentExcel(clientData, startDate, endDate);
      
      if (!result.success) {
        toast.error(result.error || 'Failed to generate export');
        return;
      }

      toast.success('Receipt & Payment account exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to generate export');
    } finally {
      setIsExporting(false);
    }
  };

  const handleGSTExport = async () => {
    if (!canExport || !clientData) {
      toast.error('Please select a client and date range');
      return;
    }

    setIsExporting(true);
    try {
      await generateGSTExcel(clientData, startDate, endDate);
      toast.success('GST report exported successfully');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to generate GST export');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label>Select Client</Label>
        <ClientSelector
          clients={clients}
          selectedClientId={selectedClientId?.toString() || null}
          onSelectClient={setSelectedClientId}
          disabled={isLoadingClients}
        />
      </div>

      <div className="space-y-2">
        <Label>Date Range</Label>
        <DateRangeFilter
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />
      </div>

      {!canExport && (
        <Alert>
          <AlertDescription>
            Please select a client and date range to enable exports
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button
          onClick={handleReceiptPaymentExport}
          disabled={!canExport || isExporting}
          className="flex-1 gap-2"
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          Receipt & Payment (Excel)
        </Button>
        <Button
          onClick={handleGSTExport}
          disabled={!canExport || isExporting}
          variant="outline"
          className="flex-1 gap-2"
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <FileSpreadsheet className="h-4 w-4" />
          )}
          GST (Excel)
        </Button>
      </div>
    </div>
  );
}
