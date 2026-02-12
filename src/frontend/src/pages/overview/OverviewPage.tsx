import { useScopeSelection } from '../../components/scope/ScopeSelector';
import ClosingBalanceCard from '../../components/balances/ClosingBalanceCard';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, Calendar, Building2, TrendingUp, TrendingDown, FileText } from 'lucide-react';

export default function OverviewPage() {
  const { selectedFinancialYearId, selectedBankAccountId } = useScopeSelection();

  const hasScope = selectedFinancialYearId && selectedBankAccountId;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Overview</h2>
        <p className="text-muted-foreground mt-1">
          Welcome to your financial portal. Manage transactions, accounts, and view insights.
        </p>
      </div>

      {hasScope ? (
        <ClosingBalanceCard />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Select a financial year and bank account above to view your balance summary
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5" />
              Upload Transactions
            </CardTitle>
            <CardDescription>
              Import bank transactions from Excel files
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Financial Years
            </CardTitle>
            <CardDescription>
              Manage your financial year periods
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Bank Accounts
            </CardTitle>
            <CardDescription>
              Set up accounts with opening balances
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Receipts Dashboard
            </CardTitle>
            <CardDescription>
              View income and receipts analysis
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingDown className="h-5 w-5 text-red-600" />
              Payments Dashboard
            </CardTitle>
            <CardDescription>
              Track expenses and payments
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              GST Records
            </CardTitle>
            <CardDescription>
              Upload and manage GST data
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    </div>
  );
}
