import type { Transaction, TransactionType } from '../../backend';
import { dateToTime } from '../time';

// Excel/CSV parser for bank transactions
// Accepts Excel (.xlsx, .xls) and CSV files
// For Excel files, users should export to CSV for best compatibility
export async function parseBankTransactions(file: File): Promise<Transaction[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        
        // Parse CSV format (Excel files should be exported as CSV)
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          reject(new Error('File must contain at least a header row and one data row'));
          return;
        }

        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        
        // Find column indices (case-insensitive)
        const dateIdx = headers.findIndex(h => h.toLowerCase() === 'date');
        const descIdx = headers.findIndex(h => h.toLowerCase() === 'description');
        const amountIdx = headers.findIndex(h => h.toLowerCase() === 'amount');

        if (dateIdx === -1 || descIdx === -1 || amountIdx === -1) {
          reject(
            new Error(
              'Missing required columns. Expected: Date, Description, Amount. Category is optional. If you have an Excel file, please export it as CSV first.'
            )
          );
          return;
        }

        const categoryIdx = headers.findIndex(h => h.toLowerCase() === 'category');

        const transactions: Transaction[] = [];

        // Parse data rows
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;

          // Simple CSV parsing (handles quoted fields)
          const values: string[] = [];
          let current = '';
          let inQuotes = false;

          for (let j = 0; j < line.length; j++) {
            const char = line[j];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              values.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          values.push(current.trim());

          if (values.length < headers.length) {
            continue; // Skip incomplete rows
          }

          const dateValue = values[dateIdx].replace(/^"|"$/g, '');
          const description = values[descIdx].replace(/^"|"$/g, '').trim();
          const amountValue = values[amountIdx].replace(/^"|"$/g, '');

          if (!description) {
            reject(new Error(`Row ${i + 1}: Description is required`));
            return;
          }

          const amount = parseFloat(amountValue);
          if (isNaN(amount) || amount === 0) {
            reject(new Error(`Row ${i + 1}: Invalid amount value. Amount must be a non-zero number (use + for receipts, - for payments)`));
            return;
          }

          // Derive transaction type from amount sign
          // Positive amount = Receipt (credit)
          // Negative amount = Payment (debit)
          let transactionType: TransactionType;
          if (amount > 0) {
            transactionType = 'credit' as TransactionType;
          } else {
            transactionType = 'debit' as TransactionType;
          }

          // Parse date
          const date = new Date(dateValue);
          if (isNaN(date.getTime())) {
            reject(new Error(`Row ${i + 1}: Invalid date format. Use YYYY-MM-DD or MM/DD/YYYY`));
            return;
          }

          const category = categoryIdx !== -1 ? values[categoryIdx]?.replace(/^"|"$/g, '').trim() : undefined;

          transactions.push({
            id: `TXN-${Date.now()}-${i}`,
            date: dateToTime(date),
            description,
            amount: Math.abs(amount), // Store absolute value
            transactionType,
            category: category || undefined,
          });
        }

        if (transactions.length === 0) {
          reject(new Error('No valid transactions found in file'));
          return;
        }

        resolve(transactions);
      } catch (error: any) {
        reject(new Error(`Failed to parse file: ${error.message}. Please ensure the file is in CSV format (or export Excel to CSV) with columns: Date, Description, Amount (use +/- for receipts/payments)`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
}
