import { useState } from 'react';
import { useGetTransactions } from '../../hooks/useQueries';
import { useScopeSelection } from '../../components/scope/ScopeSelector';
import DateRangeFilter from '../../components/filters/DateRangeFilter';
import MonthFilter from '../../components/filters/MonthFilter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TrendingUp } from 'lucide-react';
import { filterTransactionsByScope, filterTransactionsByDateRange, filterTransactionsByMonth, computeReceiptsTotal } from '../../lib/transactions/summarize';
import { formatTime, dateToTime } from '../../lib/time';
import { formatCurrency } from '../../lib/format';

export default function ReceiptsDashboardPage() {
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

  const receipts = scopedTransactions.filter((t) => t.transactionType === 'credit');

  const dateRangeReceipts = startDate || endDate
    ? filterTransactionsByDateRange(
        receipts,
        startDate ? dateToTime(startDate) : null,
        endDate ? dateToTime(endDate) : null
      )
    : receipts;

  const monthReceipts = selectedMonth
    ? filterTransactionsByMonth(receipts, selectedMonth)
    : receipts;

  const dateRangeTotal = computeReceiptsTotal(dateRangeReceipts);
  const monthTotal = computeReceiptsTotal(monthReceipts);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <TrendingUp className="h-8 w-8 text-green-600" />
          Receipts Dashboard
        </h2>
        <p className="text-muted-foreground mt-1">
          View and analyze income and receipts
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
                Select start and end dates to view receipts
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
              <CardTitle>Total Receipts</CardTitle>
              <CardDescription>
                {startDate || endDate
                  ? `Filtered by date range`
                  : 'All receipts in selected scope'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">{formatCurrency(dateRangeTotal)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {dateRangeReceipts.length} transaction(s)
              </p>
            </CardContent>
          </Card>

          {dateRangeReceipts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Receipt Transactions</CardTitle>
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
                      {dateRangeReceipts.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="whitespace-nowrap">
                            {formatTime(transaction.date)}
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell className="text-right font-medium text-green-600">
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
                Select a month to view receipts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MonthFilter selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Total Receipts</CardTitle>
              <CardDescription>
                {selectedMonth ? `For ${selectedMonth}` : 'Select a month to view receipts'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600">{formatCurrency(monthTotal)}</p>
              <p className="text-sm text-muted-foreground mt-2">
                {monthReceipts.length} transaction(s)
              </p>
            </CardContent>
          </Card>

          {monthReceipts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Receipt Transactions</CardTitle>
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
                      {monthReceipts.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell className="whitespace-nowrap">
                            {formatTime(transaction.date)}
                          </TableCell>
                          <TableCell>{transaction.description}</TableCell>
                          <TableCell className="text-right font-medium text-green-600">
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
