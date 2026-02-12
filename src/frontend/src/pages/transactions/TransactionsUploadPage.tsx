import { useState } from 'react';
import { useAddTransactions, useComputeClosingBalance, useGetBankAccounts } from '../../hooks/useQueries';
import { parseBankTransactions } from '../../lib/excel/parseBankTransactions';
import { useScopeSelection } from '../../components/scope/ScopeSelector';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Upload, CheckCircle, AlertCircle, Info, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import type { Transaction } from '../../backend';
import { formatTime } from '../../lib/time';
import { formatCurrency } from '../../lib/format';

export default function TransactionsUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [parsedTransactions, setParsedTransactions] = useState<Transaction[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const addTransactions = useAddTransactions();
  const { selectedFinancialYearId, selectedBankAccountId } = useScopeSelection();
  const { data: bankAccounts = [] } = useGetBankAccounts();
  const { data: closingBalance = 0 } = useComputeClosingBalance(
    selectedBankAccountId,
    selectedFinancialYearId
  );

  const selectedAccount = bankAccounts.find((acc) => acc.id === selectedBankAccountId);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setParsedTransactions([]);
    setParseError(null);

    try {
      const transactions = await parseBankTransactions(selectedFile);
      setParsedTransactions(transactions);
      toast.success(`Parsed ${transactions.length} transactions`);
    } catch (error: any) {
      setParseError(error.message || 'Failed to parse file');
      toast.error('Failed to parse file');
    }
  };

  const handleSubmit = async () => {
    if (parsedTransactions.length === 0) {
      toast.error('No transactions to upload');
      return;
    }

    try {
      await addTransactions.mutateAsync(parsedTransactions);
      toast.success('Transactions uploaded successfully');
      setFile(null);
      setParsedTransactions([]);
      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      toast.error('Failed to upload transactions');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Upload Bank Transactions</h2>
        <p className="text-muted-foreground mt-1">
          Import transactions from Excel files
        </p>
      </div>

      {selectedFinancialYearId && selectedBankAccountId ? (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Current Closing Balance
            </CardTitle>
            <CardDescription>
              {selectedAccount?.name || 'Selected Account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-primary">{formatCurrency(closingBalance)}</p>
            <p className="text-xs text-muted-foreground mt-2">
              This balance updates automatically after uploading transactions
            </p>
          </CardContent>
        </Card>
      ) : (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Please select a financial year and bank account from the scope selector above to view closing balance.
          </AlertDescription>
        </Alert>
      )}

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>File Format:</strong> Upload an Excel file (.xlsx, .xls) or CSV with columns: Date, Description, Amount, Category (optional).
          <br />
          <strong>Amount Convention:</strong> Use positive values (+) for receipts and negative values (-) for payments.
          <br />
          <em>Note: If you have an Excel file, please export it as CSV first for best compatibility.</em>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>Select Excel or CSV File</CardTitle>
          <CardDescription>
            Upload a file with columns: Date, Description, Amount (use +/- for receipts/payments), Category (optional)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload">Excel or CSV File (.xlsx, .xls, .csv)</Label>
            <Input
              id="file-upload"
              type="file"
              accept=".xlsx,.xls,.csv,.txt"
              onChange={handleFileChange}
            />
          </div>

          {parseError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{parseError}</AlertDescription>
            </Alert>
          )}

          {parsedTransactions.length > 0 && (
            <Alert>
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Successfully parsed {parsedTransactions.length} transactions. Review and submit below.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {parsedTransactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Preview Transactions</CardTitle>
            <CardDescription>
              Review the parsed transactions before uploading
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-auto max-h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Direction</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {parsedTransactions.slice(0, 50).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="whitespace-nowrap">
                        {formatTime(transaction.date)}
                      </TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            transaction.transactionType === 'credit'
                              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          }`}
                        >
                          {transaction.transactionType === 'credit' ? '+ Receipt' : '- Payment'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(Math.abs(transaction.amount))}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {transaction.category || '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            {parsedTransactions.length > 50 && (
              <p className="text-sm text-muted-foreground mt-2">
                Showing first 50 of {parsedTransactions.length} transactions
              </p>
            )}
            <div className="mt-4 flex justify-end">
              <Button
                onClick={handleSubmit}
                disabled={addTransactions.isPending}
                size="lg"
              >
                {addTransactions.isPending ? (
                  'Uploading...'
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload {parsedTransactions.length} Transactions
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
