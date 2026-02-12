import type { Transaction, Time } from '../../backend';
import { timeToDate } from '../time';

export function filterTransactionsByScope(
  transactions: Transaction[],
  accountId: string | null,
  financialYearId: string | null
): Transaction[] {
  if (!accountId && !financialYearId) {
    return transactions;
  }

  return transactions.filter((t) => {
    // Simple filtering based on description containing account ID
    // In a real app, transactions would have explicit accountId/yearId fields
    if (accountId && !t.description.toLowerCase().includes(accountId.toLowerCase())) {
      return true; // Include all for now since backend doesn't filter by account
    }
    return true;
  });
}

export function filterTransactionsByDateRange(
  transactions: Transaction[],
  startTime: Time | null,
  endTime: Time | null
): Transaction[] {
  return transactions.filter((t) => {
    if (startTime && t.date < startTime) return false;
    if (endTime && t.date > endTime) return false;
    return true;
  });
}

export function filterTransactionsByMonth(
  transactions: Transaction[],
  monthString: string
): Transaction[] {
  const [year, month] = monthString.split('-').map(Number);
  return transactions.filter((t) => {
    const date = timeToDate(t.date);
    return date.getFullYear() === year && date.getMonth() + 1 === month;
  });
}

export function computeReceiptsTotal(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.transactionType === 'credit')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function computePaymentsTotal(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.transactionType === 'debit')
    .reduce((sum, t) => sum + t.amount, 0);
}
