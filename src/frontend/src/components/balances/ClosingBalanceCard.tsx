import { useComputeClosingBalance, useGetTransactions, useGetBankAccounts } from '../../hooks/useQueries';
import { useScopeSelection } from '../scope/ScopeSelector';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatCurrency } from '../../lib/format';
import { filterTransactionsByScope, computeReceiptsTotal, computePaymentsTotal } from '../../lib/transactions/summarize';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

export default function ClosingBalanceCard() {
  const { selectedFinancialYearId, selectedBankAccountId } = useScopeSelection();
  const { data: transactions = [] } = useGetTransactions();
  const { data: bankAccounts = [] } = useGetBankAccounts();
  const { data: closingBalance = 0 } = useComputeClosingBalance(
    selectedBankAccountId,
    selectedFinancialYearId
  );

  const selectedAccount = bankAccounts.find((acc) => acc.id === selectedBankAccountId);
  const openingBalance = selectedAccount?.openingBalance || 0;

  const filteredTransactions = filterTransactionsByScope(
    transactions,
    selectedBankAccountId,
    selectedFinancialYearId
  );

  const receiptsTotal = computeReceiptsTotal(filteredTransactions);
  const paymentsTotal = computePaymentsTotal(filteredTransactions);

  if (!selectedFinancialYearId || !selectedBankAccountId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Account Balance</CardTitle>
          <CardDescription>Select a financial year and bank account to view balances</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Balance Summary</CardTitle>
        <CardDescription>
          {selectedAccount?.name || 'Selected Account'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Opening Balance</p>
            <p className="text-2xl font-bold">{formatCurrency(openingBalance)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              Total Receipts
            </p>
            <p className="text-2xl font-bold text-green-600">{formatCurrency(receiptsTotal)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <TrendingDown className="h-4 w-4 text-red-600" />
              Total Payments
            </p>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(paymentsTotal)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
              <Wallet className="h-4 w-4 text-primary" />
              Closing Balance (Backend)
            </p>
            <p className="text-2xl font-bold text-primary">{formatCurrency(closingBalance)}</p>
          </div>
        </div>
        <Separator />
        <div className="text-xs text-muted-foreground">
          Closing balance is computed by the backend and reflects: Opening Balance + Receipts - Payments
        </div>
      </CardContent>
    </Card>
  );
}
