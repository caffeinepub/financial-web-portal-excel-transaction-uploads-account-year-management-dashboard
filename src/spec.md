# Specification

## Summary
**Goal:** Update GST Input/Output upload, storage, and Admin GST export to use the new required column set (Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate %, and CGST+SGST or IGST) while keeping existing GST data readable and other portal behavior unchanged.

**Planned changes:**
- Update backend `GSTRRecord` model to include: date, gstin, hsnSac, taxableAmount, gstRatePercent, cgst, sgst, igst, while preserving compatibility for previously stored GST records.
- Add backend upgrade migration for persisted GST records to map legacy records into the new structure with safe defaults and no data loss.
- Update GST upload parsing to accept the new columns (no longer requiring legacy `Amount`/`Description`), validate required fields, and support either CGST+SGST or IGST tax inputs with clear error messages.
- Update GST tab UI guidance text to instruct users to upload files with the new required columns, keeping the rest of the page behavior intact.
- Update Admin portal GST Excel export so GST Input/Output sheets use the new headers and derive values from stored GST fields (including a single tax column reflecting CGST+SGST or IGST), while keeping existing date-range filtering/export flow intact.

**User-visible outcome:** Users can upload GST Input/Output files in the new format from the GST tab, and admins can export GST reports reflecting the new columns, with previously uploaded GST records still visible and usable.
