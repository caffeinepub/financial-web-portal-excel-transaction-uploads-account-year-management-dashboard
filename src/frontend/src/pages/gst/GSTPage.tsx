import { useState } from 'react';
import { useGetGSTRRecords, useAddGSTRRecords, useGetGSTTotal } from '../../hooks/useQueries';
import { parseGSTR } from '../../lib/excel/parseGSTR';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, CheckCircle, AlertCircle, FileText, Info } from 'lucide-react';
import { toast } from 'sonner';
import type { GSTRRecord, GSTRRecordType } from '../../backend';
import { formatCurrency } from '../../lib/format';

export default function GSTPage() {
  const { data: gstRecords = [] } = useGetGSTRRecords();
  const addGSTRRecords = useAddGSTRRecords();
  const { data: inputTotal = 0 } = useGetGSTTotal('input' as GSTRRecordType);
  const { data: outputTotal = 0 } = useGetGSTTotal('output' as GSTRRecordType);

  const [inputFile, setInputFile] = useState<File | null>(null);
  const [outputFile, setOutputFile] = useState<File | null>(null);
  const [parsedInputRecords, setParsedInputRecords] = useState<GSTRRecord[]>([]);
  const [parsedOutputRecords, setParsedOutputRecords] = useState<GSTRRecord[]>([]);
  const [inputError, setInputError] = useState<string | null>(null);
  const [outputError, setOutputError] = useState<string | null>(null);

  const handleInputFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setInputFile(selectedFile);
    setParsedInputRecords([]);
    setInputError(null);

    try {
      const records = await parseGSTR(selectedFile, 'input' as GSTRRecordType);
      setParsedInputRecords(records);
      toast.success(`Parsed ${records.length} GST input records`);
    } catch (error: any) {
      setInputError(error.message || 'Failed to parse file');
      toast.error('Failed to parse input file');
    }
  };

  const handleOutputFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setOutputFile(selectedFile);
    setParsedOutputRecords([]);
    setOutputError(null);

    try {
      const records = await parseGSTR(selectedFile, 'output' as GSTRRecordType);
      setParsedOutputRecords(records);
      toast.success(`Parsed ${records.length} GST output records`);
    } catch (error: any) {
      setOutputError(error.message || 'Failed to parse file');
      toast.error('Failed to parse output file');
    }
  };

  const handleInputSubmit = async () => {
    if (parsedInputRecords.length === 0) {
      toast.error('No records to upload');
      return;
    }

    try {
      await addGSTRRecords.mutateAsync(parsedInputRecords);
      toast.success('GST input records uploaded successfully');
      setInputFile(null);
      setParsedInputRecords([]);
      const fileInput = document.getElementById('input-file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      toast.error('Failed to upload GST input records');
      console.error(error);
    }
  };

  const handleOutputSubmit = async () => {
    if (parsedOutputRecords.length === 0) {
      toast.error('No records to upload');
      return;
    }

    try {
      await addGSTRRecords.mutateAsync(parsedOutputRecords);
      toast.success('GST output records uploaded successfully');
      setOutputFile(null);
      setParsedOutputRecords([]);
      const fileInput = document.getElementById('output-file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
    } catch (error: any) {
      toast.error('Failed to upload GST output records');
      console.error(error);
    }
  };

  const inputRecords = gstRecords.filter((r) => r.recordType === 'input');
  const outputRecords = gstRecords.filter((r) => r.recordType === 'output');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <FileText className="h-8 w-8" />
          GST Records
        </h2>
        <p className="text-muted-foreground mt-1">
          Upload and manage GST input and output data
        </p>
      </div>

      <Alert>
        <Info className="h-4 w-4" />
        <AlertDescription>
          <strong>Required CSV Format:</strong> Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate in %, and either CGST & SGST or IGST.
          If you have Excel files, export them as CSV first.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>GST Input</CardTitle>
            <CardDescription>Total input tax credit</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(inputTotal)}</p>
            <p className="text-sm text-muted-foreground mt-2">
              {inputRecords.length} record(s)
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>GST Output</CardTitle>
            <CardDescription>Total output tax liability</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{formatCurrency(outputTotal)}</p>
            <p className="text-sm text-muted-foreground mt-2">
              {outputRecords.length} record(s)
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="input" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="input">GST Input</TabsTrigger>
          <TabsTrigger value="output">GST Output</TabsTrigger>
        </TabsList>

        <TabsContent value="input" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upload GST Input Data</CardTitle>
              <CardDescription>
                Upload CSV file with columns: Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate in %, and either CGST & SGST or IGST
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="input-file-upload">CSV File (.csv)</Label>
                <Input
                  id="input-file-upload"
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleInputFileChange}
                />
              </div>

              {inputError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{inputError}</AlertDescription>
                </Alert>
              )}

              {parsedInputRecords.length > 0 && (
                <>
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Successfully parsed {parsedInputRecords.length} GST input records
                    </AlertDescription>
                  </Alert>
                  <Button
                    onClick={handleInputSubmit}
                    disabled={addGSTRRecords.isPending}
                    className="w-full"
                  >
                    {addGSTRRecords.isPending ? (
                      'Uploading...'
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload {parsedInputRecords.length} Records
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="output" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Upload GST Output Data</CardTitle>
              <CardDescription>
                Upload CSV file with columns: Date, GSTIN, HSN/SAC, Taxable Amount, GST Rate in %, and either CGST & SGST or IGST
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="output-file-upload">CSV File (.csv)</Label>
                <Input
                  id="output-file-upload"
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleOutputFileChange}
                />
              </div>

              {outputError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{outputError}</AlertDescription>
                </Alert>
              )}

              {parsedOutputRecords.length > 0 && (
                <>
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Successfully parsed {parsedOutputRecords.length} GST output records
                    </AlertDescription>
                  </Alert>
                  <Button
                    onClick={handleOutputSubmit}
                    disabled={addGSTRRecords.isPending}
                    className="w-full"
                  >
                    {addGSTRRecords.isPending ? (
                      'Uploading...'
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" />
                        Upload {parsedOutputRecords.length} Records
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
