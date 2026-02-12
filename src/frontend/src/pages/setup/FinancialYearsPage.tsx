import { useState } from 'react';
import { useGetFinancialYears, useCreateFinancialYear } from '../../hooks/useQueries';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Calendar, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { dateToTime } from '../../lib/time';

export default function FinancialYearsPage() {
  const { data: financialYears = [], isLoading } = useGetFinancialYears();
  const createFinancialYear = useCreateFinancialYear();
  const [startYear, setStartYear] = useState('');
  const [endYear, setEndYear] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const start = parseInt(startYear);
    const end = parseInt(endYear);

    if (!start || !end || start >= end) {
      toast.error('Please enter valid start and end years');
      return;
    }

    const startDate = new Date(start, 3, 1); // April 1st
    const endDate = new Date(end, 2, 31); // March 31st

    try {
      await createFinancialYear.mutateAsync({
        id: `FY${start}-${end}`,
        startYear: BigInt(start),
        endYear: BigInt(end),
        startDate: dateToTime(startDate),
        endDate: dateToTime(endDate),
      });
      toast.success('Financial year created successfully');
      setStartYear('');
      setEndYear('');
    } catch (error: any) {
      toast.error('Failed to create financial year');
      console.error(error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Financial Years</h2>
        <p className="text-muted-foreground mt-1">
          Manage your financial year periods
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Financial Year</CardTitle>
          <CardDescription>
            Add a new financial year period (e.g., 2024–2025)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start-year">Start Year</Label>
                <Input
                  id="start-year"
                  type="number"
                  placeholder="2024"
                  value={startYear}
                  onChange={(e) => setStartYear(e.target.value)}
                  min="2000"
                  max="2100"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end-year">End Year</Label>
                <Input
                  id="end-year"
                  type="number"
                  placeholder="2025"
                  value={endYear}
                  onChange={(e) => setEndYear(e.target.value)}
                  min="2000"
                  max="2100"
                />
              </div>
            </div>
            <Button type="submit" disabled={createFinancialYear.isPending}>
              {createFinancialYear.isPending ? (
                'Creating...'
              ) : (
                <>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Financial Year
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Financial Years</CardTitle>
          <CardDescription>
            All configured financial year periods
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : financialYears.length === 0 ? (
            <p className="text-muted-foreground">No financial years created yet</p>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Start Year</TableHead>
                    <TableHead>End Year</TableHead>
                    <TableHead>ID</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {financialYears.map((year) => (
                    <TableRow key={year.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          {year.startYear.toString()}–{year.endYear.toString()}
                        </div>
                      </TableCell>
                      <TableCell>{year.startYear.toString()}</TableCell>
                      <TableCell>{year.endYear.toString()}</TableCell>
                      <TableCell className="text-muted-foreground">{year.id}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
