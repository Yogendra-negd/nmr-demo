import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import type { Doctor } from '../types/doctor.types';

/**
 * Export service — converts doctor records into downloadable files.
 * Keeping this separate means the UI layer only calls
 * `exportService.toCsv(doctors)` / `toExcel(doctors)` without knowing
 * anything about file formats or the libraries involved.
 */

const EXPORT_COLUMNS: { key: keyof Doctor; header: string }[] = [
  { key: 'registrationNumber', header: 'Registration Number' },
  { key: 'name', header: 'Name' },
  { key: 'qualification', header: 'Qualification' },
  { key: 'specialization', header: 'Specialization' },
  { key: 'stateMedicalCouncil', header: 'State Medical Council' },
  { key: 'email', header: 'Email' },
  { key: 'phone', header: 'Phone' },
  { key: 'address', header: 'Address' },
  { key: 'registrationDate', header: 'Registration Date' },
  { key: 'status', header: 'Status' },
];

const toRows = (doctors: Doctor[]): Record<string, string> =>
  doctors.map((doctor) => {
    const row: Record<string, string> = {};
    EXPORT_COLUMNS.forEach(({ key, header }) => {
      row[header] = String(doctor[key] ?? '');
    });
    return row;
  }) as unknown as Record<string, string>;

const timestampedName = (extension: string): string => {
  const stamp = new Date().toISOString().slice(0, 10);
  return `nmr-doctors-${stamp}.${extension}`;
};

export const exportService = {
  /** Download the given doctors as a CSV file. */
  toCsv(doctors: Doctor[]): void {
    const rows = toRows(doctors) as unknown as Record<string, string>[];
    const headers = EXPORT_COLUMNS.map((col) => col.header);

    const escapeCell = (value: string): string => {
      if (/[",\n]/.test(value)) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    };

    const lines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => headers.map((h) => escapeCell(row[h] ?? '')).join(',')),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, timestampedName('csv'));
  },

  /** Download the given doctors as an Excel (.xlsx) file. */
  toExcel(doctors: Doctor[]): void {
    const rows = toRows(doctors) as unknown as Record<string, string>[];
    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: EXPORT_COLUMNS.map((col) => col.header),
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Doctors');

    const arrayBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([arrayBuffer], { type: 'application/octet-stream' });
    saveAs(blob, timestampedName('xlsx'));
  },
};
