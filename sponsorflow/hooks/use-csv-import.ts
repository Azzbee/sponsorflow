'use client';

import { useState, useCallback } from 'react';
import { ImportData, CSVMapping, ImportError } from '@/types/onboarding';

interface ParsedCSV {
  headers: string[];
  rows: any[];
}

export function useCSVImport() {
  const [importData, setImportData] = useState<ImportData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const parseCSV = useCallback((file: File): Promise<ParsedCSV> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          const lines = text.split('\n').filter((line) => line.trim());

          if (lines.length === 0) {
            reject(new Error('CSV file is empty'));
            return;
          }

          // Parse headers
          const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));

          // Parse rows
          const rows = lines.slice(1).map((line, index) => {
            const values = line.split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
            const row: any = { _rowNumber: index + 2 }; // +2 because of header and 0-index

            headers.forEach((header, i) => {
              row[header] = values[i] || '';
            });

            return row;
          });

          resolve({ headers, rows });
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };

      reader.readAsText(file);
    });
  }, []);

  const loadCSV = useCallback(
    async (file: File, type: 'companies' | 'contacts') => {
      setIsProcessing(true);

      try {
        const { headers, rows } = await parseCSV(file);

        // Create initial mapping suggestions
        const mapping: CSVMapping[] = headers.map((header) => {
          const targetField = suggestTargetField(header, type);
          return {
            sourceColumn: header,
            targetField,
            preview: rows.slice(0, 3).map((row) => row[header]),
          };
        });

        setImportData({
          type,
          file,
          mapping,
          preview: rows.slice(0, 10),
          totalRows: rows.length,
          validRows: rows.length,
          errors: [],
        });
      } catch (error) {
        console.error('Failed to parse CSV:', error);
        throw error;
      } finally {
        setIsProcessing(false);
      }
    },
    [parseCSV]
  );

  const updateMapping = useCallback(
    (sourceColumn: string, targetField: string) => {
      if (!importData) return;

      const newMapping = importData.mapping.map((m) =>
        m.sourceColumn === sourceColumn ? { ...m, targetField } : m
      );

      setImportData({
        ...importData,
        mapping: newMapping,
      });
    },
    [importData]
  );

  const validateData = useCallback(
    async (type: 'companies' | 'contacts'): Promise<ImportError[]> => {
      if (!importData || !importData.file) return [];

      setIsProcessing(true);

      try {
        const { rows } = await parseCSV(importData.file);
        const errors: ImportError[] = [];

        const requiredFields =
          type === 'companies' ? ['name'] : ['name', 'email', 'company'];

        rows.forEach((row, index) => {
          // Get mapped values
          const mappedRow: any = {};
          importData.mapping.forEach((mapping) => {
            if (mapping.targetField !== 'skip') {
              mappedRow[mapping.targetField] = row[mapping.sourceColumn];
            }
          });

          // Validate required fields
          requiredFields.forEach((field) => {
            if (!mappedRow[field] || mappedRow[field].trim() === '') {
              errors.push({
                row: row._rowNumber,
                field,
                message: `Required field "${field}" is missing`,
              });
            }
          });

          // Validate email format for contacts
          if (type === 'contacts' && mappedRow.email) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(mappedRow.email)) {
              errors.push({
                row: row._rowNumber,
                field: 'email',
                message: 'Invalid email format',
                value: mappedRow.email,
              });
            }
          }

          // Validate URL format for companies
          if (type === 'companies' && mappedRow.website) {
            try {
              new URL(mappedRow.website);
            } catch {
              // Not a critical error, just a warning
              if (!mappedRow.website.startsWith('http')) {
                // Auto-fix common issue
                row.website = `https://${mappedRow.website}`;
              }
            }
          }
        });

        const validRows = rows.length - errors.filter((e) => e.field === 'name').length;

        setImportData({
          ...importData,
          validRows,
          errors,
        });

        return errors;
      } catch (error) {
        console.error('Failed to validate data:', error);
        return [];
      } finally {
        setIsProcessing(false);
      }
    },
    [importData, parseCSV]
  );

  const processImport = useCallback(async () => {
    if (!importData || !importData.file) {
      throw new Error('No import data available');
    }

    setIsProcessing(true);

    try {
      const { rows } = await parseCSV(importData.file);
      const processedData: any[] = [];

      rows.forEach((row, index) => {
        // Skip rows with errors
        const hasError = importData.errors.some(
          (e) => e.row === row._rowNumber && e.field === 'name'
        );
        if (hasError) return;

        // Map the data
        const mappedRow: any = {};
        importData.mapping.forEach((mapping) => {
          if (mapping.targetField !== 'skip') {
            mappedRow[mapping.targetField] = row[mapping.sourceColumn];
          }
        });

        processedData.push(mappedRow);
      });

      return processedData;
    } catch (error) {
      console.error('Failed to process import:', error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [importData, parseCSV]);

  const reset = useCallback(() => {
    setImportData(null);
    setIsProcessing(false);
  }, []);

  return {
    importData,
    isProcessing,
    loadCSV,
    updateMapping,
    validateData,
    processImport,
    reset,
  };
}

// Suggest target field based on source column name
function suggestTargetField(sourceColumn: string, type: 'companies' | 'contacts'): string {
  const normalized = sourceColumn.toLowerCase().trim();

  const commonMappings: Record<string, string> = {
    // Contact fields
    name: 'name',
    'full name': 'name',
    'contact name': 'name',
    email: 'email',
    'email address': 'email',
    company: 'company',
    'company name': 'company',
    organization: 'company',
    position: 'position',
    title: 'position',
    'job title': 'position',
    phone: 'phone',
    'phone number': 'phone',
    mobile: 'phone',
    linkedin: 'linkedin',
    'linkedin url': 'linkedin',
    notes: 'notes',
    description: 'notes',

    // Company fields
    website: 'website',
    url: 'website',
    'company website': 'website',
    industry: 'industry',
    size: 'size',
    'company size': 'size',
    employees: 'size',
    address: 'address',
    location: 'address',
    city: 'city',
    state: 'state',
    country: 'country',
    'zip code': 'zip_code',
    postal: 'zip_code',
  };

  return commonMappings[normalized] || 'skip';
}
