'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCSVImport } from '@/hooks/use-csv-import';
import { Upload, FileText, AlertCircle, CheckCircle, X, Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface CSVImporterProps {
  type: 'companies' | 'contacts';
  onComplete: (data: any[]) => void;
  onBack?: () => void;
}

export function CSVImporter({ type, onComplete, onBack }: CSVImporterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<'upload' | 'mapping' | 'preview'>('upload');
  const { importData, isProcessing, loadCSV, updateMapping, validateData, processImport } =
    useCSVImport();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await loadCSV(file, type);
      setStep('mapping');
    } catch (error) {
      console.error('Failed to load CSV:', error);
      alert('Failed to load CSV file. Please check the format and try again.');
    }
  };

  const handleMapping = async () => {
    if (!importData) return;

    const errors = await validateData(type);
    setStep('preview');
  };

  const handleImport = async () => {
    try {
      const data = await processImport();
      onComplete(data);
    } catch (error) {
      console.error('Failed to import data:', error);
      alert('Failed to import data. Please try again.');
    }
  };

  const downloadTemplate = () => {
    let headers: string[];
    let sampleData: string[];

    if (type === 'companies') {
      headers = ['name', 'website', 'industry', 'size', 'address', 'phone', 'notes'];
      sampleData = [
        'Acme Corp',
        'https://www.acme.com',
        'Technology',
        '51-200',
        '123 Main St, San Francisco, CA',
        '+1-555-0123',
        'Great potential sponsor',
      ];
    } else {
      headers = ['name', 'email', 'company', 'position', 'phone', 'linkedin', 'notes'];
      sampleData = [
        'John Doe',
        'john@acme.com',
        'Acme Corp',
        'Marketing Director',
        '+1-555-0456',
        'https://linkedin.com/in/johndoe',
        'Met at conference',
      ];
    }

    const csv = [headers.join(','), sampleData.join(',')].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}-template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getFieldOptions = () => {
    if (type === 'companies') {
      return [
        { value: 'skip', label: "Don't import" },
        { value: 'name', label: 'Company Name' },
        { value: 'website', label: 'Website' },
        { value: 'industry', label: 'Industry' },
        { value: 'size', label: 'Company Size' },
        { value: 'address', label: 'Address' },
        { value: 'phone', label: 'Phone' },
        { value: 'notes', label: 'Notes' },
      ];
    } else {
      return [
        { value: 'skip', label: "Don't import" },
        { value: 'name', label: 'Contact Name' },
        { value: 'email', label: 'Email' },
        { value: 'company', label: 'Company' },
        { value: 'position', label: 'Position' },
        { value: 'phone', label: 'Phone' },
        { value: 'linkedin', label: 'LinkedIn' },
        { value: 'notes', label: 'Notes' },
      ];
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Step */}
      {step === 'upload' && (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex">
              <FileText className="w-5 h-5 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-900 mb-1">CSV Import</h4>
                <p className="text-sm text-blue-700">
                  Import your existing {type} from a CSV file. Make sure your file includes
                  headers in the first row.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Upload CSV File</h3>
              <p className="text-sm text-gray-600 mb-4">
                Click to browse or drag and drop your file here
              </p>
              <Button type="button" variant="outline">
                Select File
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            <div className="mt-6 flex items-center justify-center">
              <Button type="button" variant="link" onClick={downloadTemplate}>
                <Download className="w-4 h-4 mr-2" />
                Download CSV Template
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Mapping Step */}
      {step === 'mapping' && importData && (
        <>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Map Your Columns
            </h3>
            <p className="text-sm text-gray-600 mb-6">
              Match the columns from your CSV file to SponsorFlow fields. We've made some
              suggestions based on your column names.
            </p>

            <div className="space-y-4">
              {importData.mapping.map((mapping) => (
                <div key={mapping.sourceColumn} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      {mapping.sourceColumn}
                    </Label>
                    {mapping.preview && mapping.preview.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Example: {mapping.preview[0]}
                      </p>
                    )}
                  </div>
                  <div>
                    <Select
                      value={mapping.targetField}
                      onValueChange={(value) =>
                        updateMapping(mapping.sourceColumn, value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {getFieldOptions().map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep('upload')}
            >
              Back
            </Button>
            <Button type="button" onClick={handleMapping} disabled={isProcessing}>
              {isProcessing ? 'Validating...' : 'Continue'}
            </Button>
          </div>
        </>
      )}

      {/* Preview Step */}
      {step === 'preview' && importData && (
        <>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Review Import
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm text-blue-600 mb-1">Total Rows</p>
                <p className="text-2xl font-bold text-blue-900">{importData.totalRows}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm text-green-600 mb-1">Valid</p>
                <p className="text-2xl font-bold text-green-900">{importData.validRows}</p>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <p className="text-sm text-red-600 mb-1">Errors</p>
                <p className="text-2xl font-bold text-red-900">{importData.errors.length}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm text-purple-600 mb-1">Will Import</p>
                <p className="text-2xl font-bold text-purple-900">{importData.validRows}</p>
              </div>
            </div>

            {importData.errors.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-sm font-medium text-yellow-900 mb-2">
                      {importData.errors.length} Issues Found
                    </h4>
                    <div className="space-y-2">
                      {importData.errors.slice(0, 5).map((error, index) => (
                        <p key={index} className="text-sm text-yellow-700">
                          Row {error.row}: {error.message} ({error.field})
                        </p>
                      ))}
                      {importData.errors.length > 5 && (
                        <p className="text-sm text-yellow-600">
                          And {importData.errors.length - 5} more...
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex">
                <CheckCircle className="w-5 h-5 text-green-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-green-900 mb-1">
                    Ready to Import
                  </h4>
                  <p className="text-sm text-green-700">
                    {importData.validRows} {type} will be imported. Rows with errors will be
                    skipped.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={() => setStep('mapping')}
            >
              Back
            </Button>
            <Button type="button" onClick={handleImport} disabled={isProcessing}>
              {isProcessing ? 'Importing...' : `Import ${importData.validRows} ${type}`}
            </Button>
          </div>
        </>
      )}

      {/* Skip option */}
      {step === 'upload' && onBack && (
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => onComplete([])}
          >
            Skip for now
          </Button>
        </div>
      )}
    </div>
  );
}
