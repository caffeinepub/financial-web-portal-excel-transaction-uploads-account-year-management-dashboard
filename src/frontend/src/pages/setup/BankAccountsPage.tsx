import { useState } from 'react';
import { useGetBankAccounts, useCreateBankAccount, useGetFinancialYears } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '../../lib/format';

export default function BankAccountsPage() {
  const { data: bankAccounts = [], isLoading } = useGetBankAccounts();
  const { data: financialYears = [] } = useGetFinancialYears();
  const createBankAccount = useCreateBankAccount();
  const [accountName, setAccountName] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [selectedYearId, setSelectedYearId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!accountName.trim() || !selectedYearId) {
      toast.error('Please fill in all fields');
      return;
    }

    const balance = parseFloat(openingBalance) || 0;

    try {
      await createBankAccount.mutateAsync({
        id: `ACC-${Date.now()}`,
        name: accountName.trim(),
        openingBalance: balance,
        financialYearId: selectedYearId,
      });
      toast.success('Bank account created successfully');
      setAccountName('');
      setOpeningBalance('');
      setSelectedYearId('');
    } catch (error: any) {
      toast.error('Failed to create bank account');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Bank Accounts</h2>
        <p className="text-muted-foreground mt-1">
          Manage your bank accounts and opening balances
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Bank Account</CardTitle>
          <CardDescription>
            Add a new bank account with opening balance for a financial year
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="account-name">Account Name</Label>
              <Input
                id="account-name"
                placeholder="e.g., HDFC Current Account"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="financial-year">Financial Year</Label>
              <Select value={selectedYearId} onValueChange={setSelectedYearId}>
                <SelectTrigger id="financial-year">
                  <SelectValue placeholder="Select financial year" />
                </SelectTrigger>
                <SelectContent>
                  {financialYears.map((year) => (
                    <SelectItem key={year.id} value={year.id}>
                      {year.startYear.toString()}–{year.endYear.toString()}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="opening-balance">Opening Balance</Label>
              <Input
                id="opening-balance"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={createBankAccount.isPending}>
              {createBankAccount.isPending ? (
                'Creating...'
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Bank Account
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bank Accounts</CardTitle>
          <CardDescription>
            All configured bank accounts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : bankAccounts.length === 0 ? (
            <p className="text-muted-foreground">No bank accounts created yet</p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account Name</TableHead>
                    <TableHead>Financial Year</TableHead>
                    <TableHead className="text-right">Opening Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bankAccounts.map((account) => {
                    const year = financialYears.find((y) => y.id === account.financialYearId);
                    return (
                      <TableRow key={account.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            {account.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          {year
                            ? `${year.startYear.toString()}–${year.endYear.toString()}`
                            : account.financialYearId}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(account.openingBalance)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
