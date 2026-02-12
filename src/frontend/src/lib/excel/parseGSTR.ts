import type { GSTRRecord, GSTRRecordType } from '../../backend';
import { dateToTime } from '../time';

// Simple CSV parser for GST records with new column structure
export async function parseGSTR(file: File, recordType: GSTRRecordType): Promise<GSTRRecord[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        
        // Parse CSV format
        const lines = text.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          reject(new Error('File must contain at least a header row and one data row'));
          return;
        }

        // Parse header
        const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
        
        // Find column indices (case-insensitive, flexible matching)
        const dateIdx = headers.findIndex(h => h.toLowerCase() === 'date');
        const gstinIdx = headers.findIndex(h => 
          h.toLowerCase() === 'gstin' || h.toLowerCase() === 'gst in'
        );
        const hsnSacIdx = headers.findIndex(h => 
          h.toLowerCase() === 'hsn/sac' || 
          h.toLowerCase() === 'hsn' || 
          h.toLowerCase() === 'sac' ||
          h.toLowerCase() === 'hsn code' ||
          h.toLowerCase() === 'sac code'
        );
        const taxableAmountIdx = headers.findIndex(h => 
          h.toLowerCase() === 'taxable amount' || 
          h.toLowerCase() === 'taxable value' ||
          h.toLowerCase() === 'taxable'
        );
        const gstRateIdx = headers.findIndex(h => 
          h.toLowerCase() === 'gst rate in %' || 
          h.toLowerCase() === 'gst rate' ||
          h.toLowerCase() === 'rate' ||
          h.toLowerCase().includes('gst') && h.toLowerCase().includes('%')
        );
        const cgstIdx = headers.findIndex(h => 
          h.toLowerCase() === 'cgst' || 
          h.toLowerCase() === 'cgst amount'
        );
        const sgstIdx = headers.findIndex(h => 
          h.toLowerCase() === 'sgst' || 
          h.toLowerCase() === 'sgst amount'
        );
        const igstIdx = headers.findIndex(h => 
          h.toLowerCase() === 'igst' || 
          h.toLowerCase() === 'igst amount'
        );

        // Validate required columns
        const missingColumns: string[] = [];
        if (dateIdx === -1) missingColumns.push('Date');
        if (gstinIdx === -1) missingColumns.push('GSTIN');
        if (hsnSacIdx === -1) missingColumns.push('HSN/SAC');
        if (taxableAmountIdx === -1) missingColumns.push('Taxable Amount');
        if (gstRateIdx === -1) missingColumns.push('GST Rate in %');

        if (missingColumns.length > 0) {
          reject(
            new Error(
              `Missing required columns: ${missingColumns.join(', ')}. Expected columns: Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate in %, and either CGST & SGST or IGST. Please export your Excel file as CSV format.`
            )
          );
          return;
        }

        // Check for tax columns
        const hasCGSTSGST = cgstIdx !== -1 && sgstIdx !== -1;
        const hasIGST = igstIdx !== -1;

        if (!hasCGSTSGST && !hasIGST) {
          reject(
            new Error(
              'Missing tax columns. File must contain either both CGST and SGST columns, or an IGST column.'
            )
          );
          return;
        }

        const records: GSTRRecord[] = [];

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

          // Parse date (required)
          const dateValue = values[dateIdx].replace(/^"|"$/g, '').trim();
          if (!dateValue) {
            reject(new Error(`Row ${i + 1}: Date is required`));
            return;
          }
          const parsedDate = new Date(dateValue);
          if (isNaN(parsedDate.getTime())) {
            reject(new Error(`Row ${i + 1}: Invalid date format "${dateValue}"`));
            return;
          }
          const date = dateToTime(parsedDate);

          // Parse GSTIN (required)
          const gstin = values[gstinIdx].replace(/^"|"$/g, '').trim();
          if (!gstin) {
            reject(new Error(`Row ${i + 1}: GSTIN is required`));
            return;
          }

          // Parse HSN/SAC (required)
          const hsnCode = values[hsnSacIdx].replace(/^"|"$/g, '').trim();
          if (!hsnCode) {
            reject(new Error(`Row ${i + 1}: HSN/SAC is required`));
            return;
          }

          // Parse taxable amount (required)
          const taxableAmountValue = values[taxableAmountIdx].replace(/^"|"$/g, '').replace(/,/g, '');
          const taxableAmount = parseFloat(taxableAmountValue);
          if (isNaN(taxableAmount)) {
            reject(new Error(`Row ${i + 1}: Invalid taxable amount value "${taxableAmountValue}"`));
            return;
          }

          // Parse GST rate (required)
          const gstRateValue = values[gstRateIdx].replace(/^"|"$/g, '').replace(/%/g, '').trim();
          const gstRateFloat = parseFloat(gstRateValue);
          if (isNaN(gstRateFloat)) {
            reject(new Error(`Row ${i + 1}: Invalid GST rate value "${gstRateValue}"`));
            return;
          }
          const gstRate = Math.round(gstRateFloat);

          // Parse tax components
          let cgst: number | undefined;
          let sgst: number | undefined;
          let igst: number | undefined;

          if (hasCGSTSGST) {
            const cgstValue = values[cgstIdx].replace(/^"|"$/g, '').replace(/,/g, '').trim();
            const sgstValue = values[sgstIdx].replace(/^"|"$/g, '').replace(/,/g, '').trim();
            
            cgst = cgstValue ? parseFloat(cgstValue) : 0;
            sgst = sgstValue ? parseFloat(sgstValue) : 0;

            if (isNaN(cgst)) {
              reject(new Error(`Row ${i + 1}: Invalid CGST value "${cgstValue}"`));
              return;
            }
            if (isNaN(sgst)) {
              reject(new Error(`Row ${i + 1}: Invalid SGST value "${sgstValue}"`));
              return;
            }
          }

          if (hasIGST) {
            const igstValue = values[igstIdx].replace(/^"|"$/g, '').replace(/,/g, '').trim();
            igst = igstValue ? parseFloat(igstValue) : 0;

            if (isNaN(igst)) {
              reject(new Error(`Row ${i + 1}: Invalid IGST value "${igstValue}"`));
              return;
            }
          }

          // Build description from available data
          const description = `GSTIN: ${gstin} | HSN/SAC: ${hsnCode} | Rate: ${gstRate}%`;

          records.push({
            id: `GSTR-${recordType.toUpperCase()}-${Date.now()}-${i}`,
            recordType,
            gstin,
            date,
            hsnCode,
            gstRate,
            description,
            taxableAmount,
            cgstsSgst: (cgst !== undefined && sgst !== undefined) ? { cgst, sgst } : undefined,
            igst,
          });
        }

        if (records.length === 0) {
          reject(new Error('No valid records found in file'));
          return;
        }

        resolve(records);
      } catch (error: any) {
        reject(new Error(`Failed to parse file: ${error.message}. Please ensure the file is in CSV format with required columns: Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate in %, and either CGST & SGST or IGST.`));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
}
