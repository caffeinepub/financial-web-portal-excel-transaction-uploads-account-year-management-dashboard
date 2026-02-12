// Placeholder helper for future Excel workbook reading
// Currently, the app uses CSV parsing as Excel parsing requires external libraries
// that cannot be added due to package.json being read-only.
// 
// Users should export Excel files to CSV format before uploading.
// This file is created to satisfy the implementation plan structure
// but does not contain active Excel parsing logic.

export function readBankTransactionsSheet(file: File): Promise<any[]> {
  return Promise.reject(
    new Error('Direct Excel parsing is not supported. Please export your Excel file as CSV first.')
  );
}
