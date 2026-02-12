import { useState, useEffect } from 'react';
import { useGetFinancialYears } from '../../hooks/useQueries';
import { useGetBankAccounts } from '../../hooks/useQueries';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export function useScopeSelection() {
  const [selectedFinancialYearId, setSelectedFinancialYearId] = useState<string | null>(() => {
    return localStorage.getItem('selectedFinancialYearId');
  });
  const [selectedBankAccountId, setSelectedBankAccountId] = useState<string | null>(() => {
    return localStorage.getItem('selectedBankAccountId');
  });

  useEffect(() => {
    if (selectedFinancialYearId) {
      localStorage.setItem('selectedFinancialYearId', selectedFinancialYearId);
    } else {
      localStorage.removeItem('selectedFinancialYearId');
    }
  }, [selectedFinancialYearId]);

  useEffect(() => {
    if (selectedBankAccountId) {
      localStorage.setItem('selectedBankAccountId', selectedBankAccountId);
    } else {
      localStorage.removeItem('selectedBankAccountId');
    }
  }, [selectedBankAccountId]);

  return {
    selectedFinancialYearId,
    setSelectedFinancialYearId,
    selectedBankAccountId,
    setSelectedBankAccountId,
  };
}

export default function ScopeSelector() {
  const { data: financialYears = [] } = useGetFinancialYears();
  const { data: bankAccounts = [] } = useGetBankAccounts();
  const {
    selectedFinancialYearId,
    setSelectedFinancialYearId,
    selectedBankAccountId,
    setSelectedBankAccountId,
  } = useScopeSelection();

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="flex-1 space-y-2">
        <Label htmlFor="financial-year" className="text-xs font-medium">
          Financial Year
        </Label>
        <Select value={selectedFinancialYearId || ''} onValueChange={setSelectedFinancialYearId}>
          <SelectTrigger id="financial-year">
            <SelectValue placeholder="Select financial year" />
          </SelectTrigger>
          <SelectContent>
            {financialYears.map((year) => (
              <SelectItem key={year.id} value={year.id}>
                {year.startYear}–{year.endYear}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex-1 space-y-2">
        <Label htmlFor="bank-account" className="text-xs font-medium">
          Bank Account
        </Label>
        <Select value={selectedBankAccountId || ''} onValueChange={setSelectedBankAccountId}>
          <SelectTrigger id="bank-account">
            <SelectValue placeholder="Select bank account" />
          </SelectTrigger>
          <SelectContent>
            {bankAccounts.map((account) => (
              <SelectItem key={account.id} value={account.id}>
                {account.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
