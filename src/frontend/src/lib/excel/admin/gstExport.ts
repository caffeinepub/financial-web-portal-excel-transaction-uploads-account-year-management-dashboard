import type { ClientDetailedView, GSTRRecord } from '../../../backend';
import { downloadExcel } from './downloadExcel';

export async function generateGSTExcel(
  clientData: ClientDetailedView,
  startDate: Date,
  endDate: Date
): Promise<void> {
  // Load SheetJS library
  if (typeof window === 'undefined' || !(window as any).XLSX) {
    throw new Error('Excel library not loaded. Please refresh the page.');
  }

  const XLSX = (window as any).XLSX;

  // Filter GST records by date range
  const startTime = startDate.getTime() * 1_000_000;
  const endTime = endDate.getTime() * 1_000_000;

  const allGSTRecords = clientData.financialYears.flatMap(fy => fy.gstRecords);
  const filteredRecords = allGSTRecords.filter(r => {
    if (!r.date) return true; // Include records without dates
    const recordTime = Number(r.date);
    return recordTime >= startTime && recordTime <= endTime;
  });

  // Separate input and output
  const inputRecords = filteredRecords.filter(r => r.recordType === 'input');
  const outputRecords = filteredRecords.filter(r => r.recordType === 'output');

  // Helper to convert records to table data with new column structure
  const convertToTableData = (records: GSTRRecord[]): any[][] => {
    const headers = ['Date', 'GSTIN', 'HSN/SAC', 'Taxable Amount', 'GST Rate in %', 'CGST & SGST or IGST'];
    const rows = records.map(record => {
      const dateStr = record.date 
        ? new Date(Number(record.date) / 1_000_000).toLocaleDateString()
        : '';
      
      const gstin = record.gstin || '';
      const hsnSac = record.hsnCode || '';
      const taxableAmount = record.taxableAmount?.toFixed(2) || '0.00';
      const gstRate = record.gstRate !== undefined ? `${record.gstRate}%` : '';
      
      // Format tax column - show either CGST+SGST or IGST
      let taxColumn = '';
      if (record.cgstsSgst) {
        const cgst = record.cgstsSgst.cgst.toFixed(2);
        const sgst = record.cgstsSgst.sgst.toFixed(2);
        taxColumn = `CGST: ${cgst}, SGST: ${sgst}`;
      } else if (record.igst !== undefined) {
        taxColumn = `IGST: ${record.igst.toFixed(2)}`;
      }
      
      return [
        dateStr,
        gstin,
        hsnSac,
        taxableAmount,
        gstRate,
        taxColumn,
      ];
    });

    return [headers, ...rows];
  };

  // Create workbook
  const wb = XLSX.utils.book_new();

  // GST Input sheet
  const inputData = convertToTableData(inputRecords);
  const inputSheet = XLSX.utils.aoa_to_sheet([
    ['GST Input Records'],
    [`Client: ${clientData.profile.name}`],
    [`Period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`],
    [],
    ...inputData
  ]);
  inputSheet['!cols'] = [
    { wch: 12 },  // Date
    { wch: 18 },  // GSTIN
    { wch: 12 },  // HSN/SAC
    { wch: 15 },  // Taxable Amount
    { wch: 15 },  // GST Rate in %
    { wch: 30 }   // CGST & SGST or IGST
  ];
  XLSX.utils.book_append_sheet(wb, inputSheet, 'GST Input');

  // GST Output sheet
  const outputData = convertToTableData(outputRecords);
  const outputSheet = XLSX.utils.aoa_to_sheet([
    ['GST Output Records'],
    [`Client: ${clientData.profile.name}`],
    [`Period: ${startDate.toLocaleDateString()} to ${endDate.toLocaleDateString()}`],
    [],
    ...outputData
  ]);
  outputSheet['!cols'] = [
    { wch: 12 },  // Date
    { wch: 18 },  // GSTIN
    { wch: 12 },  // HSN/SAC
    { wch: 15 },  // Taxable Amount
    { wch: 15 },  // GST Rate in %
    { wch: 30 }   // CGST & SGST or IGST
  ];
  XLSX.utils.book_append_sheet(wb, outputSheet, 'GST Output');

  // Generate filename
  const filename = `GST_Report_${clientData.profile.name.replace(/\s+/g, '_')}_${startDate.toISOString().split('T')[0]}_to_${endDate.toISOString().split('T')[0]}.xlsx`;

  // Download
  downloadExcel(wb, filename);
}
