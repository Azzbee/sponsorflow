import { toast } from 'sonner';

export interface ExportColumn {
  key: string;
  label: string;
  format?: (value: any) => string;
}

export function exportToCSV<T extends Record<string, any>>(
  data: T[],
  columns: ExportColumn[],
  filename: string
) {
  if (!data || data.length === 0) {
    toast.error('No data to export');
    return;
  }

  try {
    // Create headers
    const headers = columns.map((col) => col.label);

    // Create rows
    const rows = data.map((item) =>
      columns.map((col) => {
        const value = item[col.key];
        if (col.format) {
          return col.format(value);
        }
        if (value === null || value === undefined) {
          return '';
        }
        // Escape quotes and wrap in quotes if contains comma
        const stringValue = String(value);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
          return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
      })
    );

    // Combine headers and rows
    const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');

    // Create and download file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success('Export successful', {
      description: `Downloaded ${filename}.csv`,
    });
  } catch (error) {
    console.error('Export error:', error);
    toast.error('Export failed', {
      description: 'An error occurred while exporting data',
    });
  }
}

export function exportToJSON<T>(data: T, filename: string) {
  if (!data) {
    toast.error('No data to export');
    return;
  }

  try {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.json`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success('Export successful', {
      description: `Downloaded ${filename}.json`,
    });
  } catch (error) {
    console.error('Export error:', error);
    toast.error('Export failed');
  }
}

export function formatCurrency(value: number): string {
  return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatDate(date: Date | string): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}
