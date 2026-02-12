import { useState } from 'react';
import { useGetTransactions } from '../../hooks/useQueries';
import { useScopeSelection } from '../../components/scope/ScopeSelector';
import DateRangeFilter from '../../components/filters/DateRangeFilter';
import MonthFilter from '../../components/filters/MonthFilter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingDown } from 'lucide-react';
import { filterTransactionsByScope, filterTransactionsByDateRange, filterTransactionsByMonth, computePaymentsTotal } from '../../lib/transactions/summarize';
import { formatTime, dateToTime } from '../../lib/time';
import { formatCurrency } from '../../lib/format';

export default function PaymentsDashboardPage() {
  const { data: transactions = [] } = useGetTransactions();
  const { selectedFinancialYearId, selectedBankAccountId } = useScopeSelection();
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const scopedTransactions = filterTransactionsByScope(
    transactions,
    selectedBankAccountId,
    selectedFinancialYearId
  );

  const payments = scopedTransactions.filter((t) => t.transactionType === 'debit');

  const dateRangePayments = startDate || endDate
    ? filterTransactionsByDateRange(
        payments,
        startDate ? dateToTime(startDate) : null,
        endDate ? dateToTime(endDate) : null
      )
    : payments;

  const monthPayments = selectedMonth
    ? filterTransactionsByMonth(payments, selectedMonth)
    : payments;

  const dateRangeTotal = computePaymentsTotal(dateRangePayments);
  const monthTotal = computePaymentsTotal(monthPayments);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <TrendingDown className="h-8 w-8 text-red-600" />
          Payments Dashboard
        </h2>
        <p className="text-muted-foreground mt-1">
          View and analyze expenses and payments
        </p>
      </div>

      <Tabs defaultValue="date-range" className="space-y-4">
        <TabsList>
          <TabsTrigger value="date-range">Date Range</TabsTrigger>
          <TabsTrigger value="month">By Month</TabsTrigger>
        </TabsList>

        <TabsContent value="date-range" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filter by Date Range</CardTitle>
              <CardDescription>
                Select start and end dates to view payments
              </CardDescription>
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

          <Card>
            <CardHeader>
              <CardTitle>Total Payments</CardTitle>
              <CardDescription>
                {startDate || endDate
                  ? `Filtered by date range`
                  : 'All payments in selected scope'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-600">{formatCurrency(dateRangeTotal)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {dateRangePayments.length} transaction(s)
              </p>
            </CardContent>
          </Card>

          {dateRangePayments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-auto max-h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Category</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dateRangePayments.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="whitespace-nowrap">
                            {formatTime(transaction.date)}
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell className="text-right font-medium text-red-600">
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {transaction.category || '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="month" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Filter by Month</CardTitle>
              <CardDescription>
                Select a month to view payments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MonthFilter selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Payments</CardTitle>
              <CardDescription>
                {selectedMonth ? `For ${selectedMonth}` : 'Select a month to view payments'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-600">{formatCurrency(monthTotal)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {monthPayments.length} transaction(s)
              </p>
            </CardContent>
          </Card>

          {monthPayments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Payment Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border overflow-auto max-h-96">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Category</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {monthPayments.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="whitespace-nowrap">
                            {formatTime(transaction.date)}
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell className="text-right font-medium text-red-600">
                            {formatCurrency(transaction.amount)}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {transaction.category || '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
