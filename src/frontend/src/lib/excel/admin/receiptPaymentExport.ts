import type { ClientDetailedView, Transaction, BankAccount } from '../../../backend';
import { downloadExcel } from './downloadExcel';

interface ExportResult {
  success: boolean;
  error?: string;
}

export async function generateReceiptPaymentExcel(
  clientData: ClientDetailedView,
  startDate: Date,
  endDate: Date
): Promise<ExportResult> {
  try {
    // Load SheetJS library
    if (typeof window === 'undefined' || !(window as any).XLSX) {
      return { success: false, error: 'Excel library not loaded. Please refresh the page.' };
    }

    const XLSX = (window as any).XLSX;

    // Filter transactions by date range
    const startTime = startDate.getTime() * 1_000_000;
    const endTime = endDate.getTime() * 1_000_000;

    const allTransactions = clientData.financialYears.flatMap(fy => fy.transactions);
    const filteredTransactions = allTransactions.filter(t => {
      const txTime = Number(t.date);
      return txTime >= startTime && txTime <= endTime;
    });

    // Separate receipts and payments
    const receipts = filteredTransactions.filter(t => t.transactionType === 'credit');
    const payments = filteredTransactions.filter(t => t.transactionType === 'debit');

    // Calculate opening balances from all bank accounts
    const allBankAccounts = clientData.financialYears.flatMap(fy => fy.bankAccounts);
    const totalOpeningBalance = allBankAccounts.reduce((sum, acc) => sum + acc.openingBalance, 0);

    // Group transactions by category
    const groupByCategory = (transactions: Transaction[]) => {
      const grouped = new Map<string, number>();
      transactions.forEach(t => {
        const category = t.category || 'Uncategorized';
        grouped.set(category, (grouped.get(category) || 0) + t.amount);
      });
      return Array.from(grouped.entries()).map(([category, amount]) => ({ category, amount }));
    };

    const receiptsByCategory = groupByCategory(receipts);
    const paymentsByCategory = groupByCategory(payments);

    // Calculate totals
    const totalReceipts = receipts.reduce((sum, t) => sum + t.amount, 0);
    const totalPayments = payments.reduce((sum, t) => sum + t.amount, 0);
    const closingBalance = totalOpeningBalance + totalReceipts - totalPayments;

    // Validate T-account balance
    const receiptSideTotal = totalOpeningBalance + totalReceipts;
    const paymentSideTotal = totalPayments + closingBalance;
    const isBalanced = Math.abs(receiptSideTotal - paymentSideTotal) < 0.01;

    if (!isBalanced) {
      return {
        success: false,
        error: `T-account does not balance. Receipt side: ₹${receiptSideTotal.toFixed(2)}, Payment side: ₹${paymentSideTotal.toFixed(2)}`
      };
    }

    // Build T-account data
    const data: any[][] = [
      ['Receipt & Payment Account'],
      [`For the period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`],
      [`Client: ${clientData.profile.name}`],
      [],
      ['Receipts', '', 'Amount (₹)', '', 'Payments', '', 'Amount (₹)'],
    ];

    // Add opening balance
    data.push(['Opening Bank Balances', '', totalOpeningBalance.toFixed(2), '', '', '', '']);

    // Add categorized transactions
    const maxRows = Math.max(receiptsByCategory.length, paymentsByCategory.length);
    for (let i = 0; i < maxRows; i++) {
      const receipt = receiptsByCategory[i];
      const payment = paymentsByCategory[i];
      
      data.push([
        receipt ? receipt.category : '',
        '',
        receipt ? receipt.amount.toFixed(2) : '',
        '',
        payment ? payment.category : '',
        '',
        payment ? payment.amount.toFixed(2) : ''
      ]);
    }

    // Add closing balance on payment side
    data.push(['', '', '', '', 'Closing Bank Balances', '', closingBalance.toFixed(2)]);

    // Add totals
    data.push([]);
    data.push([
      'Total',
      '',
      receiptSideTotal.toFixed(2),
      '',
      'Total',
      '',
      paymentSideTotal.toFixed(2)
    ]);

    // Create workbook
    const ws = XLSX.utils.aoa_to_sheet(data);
    
    // Set column widths
    ws['!cols'] = [
      { wch: 30 },
      { wch: 2 },
      { wch: 15 },
      { wch: 3 },
      { wch: 30 },
      { wch: 2 },
      { wch: 15 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Receipt & Payment');

    // Generate filename
    const filename = `Receipt_Payment_${clientData.profile.name.replace(/\s+/g, '_')}_${startDate.toISOString().split('T')[0]}_to_${endDate.toISOString().split('T')[0]}.xlsx`;

    // Download
    downloadExcel(wb, filename);

    return { success: true };
  } catch (error) {
    console.error('Receipt & Payment export error:', error);
    return { success: false, error: 'An unexpected error occurred during export' };
  }
}
