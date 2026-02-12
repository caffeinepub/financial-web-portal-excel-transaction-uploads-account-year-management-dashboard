import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Transaction, BankAccount, FinancialYear, GSTRRecord, GSTRRecordType } from '../backend';

// Transactions
export function useGetTransactions() {
  const { actor, isFetching } = useActor();

  return useQuery<Transaction[]>({
    queryKey: ['transactions'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getTransactions();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddTransactions() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (transactions: Transaction[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTransactions(transactions);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
      queryClient.invalidateQueries({ queryKey: ['closingBalance'] });
    },
  });
}

// Financial Years
export function useGetFinancialYears() {
  const { actor, isFetching } = useActor();

  return useQuery<FinancialYear[]>({
    queryKey: ['financialYears'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFinancialYears();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateFinancialYear() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (financialYear: FinancialYear) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createFinancialYear(financialYear);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['financialYears'] });
    },
  });
}

// Bank Accounts
export function useGetBankAccounts() {
  const { actor, isFetching } = useActor();

  return useQuery<BankAccount[]>({
    queryKey: ['bankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getBankAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateBankAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (account: BankAccount) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createBankAccount(account);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['closingBalance'] });
    },
  });
}

// Closing Balance
export function useComputeClosingBalance(accountId: string | null, financialYearId: string | null) {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ['closingBalance', accountId, financialYearId],
    queryFn: async () => {
      if (!actor || !accountId || !financialYearId) return 0;
      return actor.computeClosingBalance(accountId, financialYearId);
    },
    enabled: !!actor && !isFetching && !!accountId && !!financialYearId,
  });
}

// GST Records
export function useGetGSTRRecords() {
  const { actor, isFetching } = useActor();

  return useQuery<GSTRRecord[]>({
    queryKey: ['gstRecords'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getGSTRRecords();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddGSTRRecords() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (records: GSTRRecord[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addGSTRRecords(records);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['gstRecords'] });
      queryClient.invalidateQueries({ queryKey: ['gstTotals'] });
    },
  });
}

export function useGetGSTTotal(recordType: GSTRRecordType | null) {
  const { actor, isFetching } = useActor();

  return useQuery<number>({
    queryKey: ['gstTotals', recordType],
    queryFn: async () => {
      if (!actor || !recordType) return 0;
      return actor.getTotalForGSTRRecordType(recordType);
    },
    enabled: !!actor && !isFetching && !!recordType,
  });
}
