import type { RegistrationMemberEntry, RegistrationRecord, TrackSlug } from '@/types/portal';

export interface RawImportRow {
  [key: string]: unknown;
}

export interface ColumnMapping {
  registrationRef: string;
  teamId: string;
  teamName: string;
  institution: string;
  track: string;
  leaderEmail: string;
  leaderName: string;
  memberEmails: string;
}

export interface ImportRowValidationResult {
  rowNumber: number;
  valid: boolean;
  errors: string[];
  record?: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'>;
}

export interface ParsedImportPreview {
  headers: string[];
  totalRows: number;
  validRecords: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'>[];
  invalidRows: ImportRowValidationResult[];
}

export const DEFAULT_COLUMN_MAPPING: ColumnMapping = {
  registrationRef: 'registrationRef',
  teamId: 'teamId',
  teamName: 'teamName',
  institution: 'institution',
  track: 'track',
  leaderEmail: 'leaderEmail',
  leaderName: 'leaderName',
  memberEmails: 'memberEmails',
};

export function normalizeEmail(value: unknown): string {
  return String(value ?? '').trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function normalizeTrackSlug(value: unknown): TrackSlug | null {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw.includes('cyber')) return 'cybersecurity';
  if (raw.includes('net')) return 'networking';
  if (raw.includes('ai') || raw.includes('artificial')) return 'artificial-intelligence';
  return null;
}

export function parseCsvText(csvText: string): { headers: string[]; rows: RawImportRow[] } {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) return { headers: [], rows: [] };

  const splitLine = (line: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        cells.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitLine(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const values = splitLine(line);
    const row: RawImportRow = {};
    headers.forEach((h, idx) => {
      row[h] = values[idx] ?? '';
    });
    return row;
  });

  return { headers, rows };
}

/**
 * Dynamically loads xlsx only when an organizer imports an Excel workbook,
 * keeping xlsx out of the initial public bundle.
 */
export async function parseSpreadsheetFile(file: File): Promise<{
  headers: string[];
  rows: RawImportRow[];
}> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.csv')) {
    const text = await file.text();
    return parseCsvText(text);
  }

  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) return { headers: [], rows: [] };

  const sheet = workbook.Sheets[firstSheet];
  const rows = XLSX.utils.sheet_to_json<RawImportRow>(sheet, { defval: '' });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return { headers, rows };
}

export function validateImportRows(
  rows: RawImportRow[],
  mapping: ColumnMapping = DEFAULT_COLUMN_MAPPING,
  importBatchId?: string,
): ParsedImportPreview {
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  const seenTeamIds = new Set<string>();
  const seenRefs = new Set<string>();
  const validRecords: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'>[] = [];
  const invalidRows: ImportRowValidationResult[] = [];

  rows.forEach((row, idx) => {
    const rowNumber = idx + 2;
    const errors: string[] = [];

    const registrationRef = String(row[mapping.registrationRef] ?? '')
      .trim()
      .toUpperCase();
    const teamId = String(row[mapping.teamId] ?? '')
      .trim()
      .toUpperCase();
    const teamName = String(row[mapping.teamName] ?? '').trim();
    const institution = String(row[mapping.institution] ?? '').trim() || 'Pending Institution';
    const trackSlug = normalizeTrackSlug(row[mapping.track]);
    const leaderEmail = normalizeEmail(row[mapping.leaderEmail]);
    const leaderName = String(row[mapping.leaderName] ?? '').trim() || 'Team Leader';

    if (!registrationRef) errors.push('Missing registration reference');
    if (!teamId) errors.push('Missing Team ID');
    if (!teamName) errors.push('Missing Team Name');
    if (!trackSlug) errors.push('Invalid or unrecognized track');
    if (!leaderEmail || !isValidEmail(leaderEmail)) {
      errors.push('Invalid or missing leader email');
    }

    if (teamId && seenTeamIds.has(teamId)) {
      errors.push(`Duplicate Team ID in batch: ${teamId}`);
    }
    if (registrationRef && seenRefs.has(registrationRef)) {
      errors.push(`Duplicate Registration Ref in batch: ${registrationRef}`);
    }

    if (errors.length > 0 || !trackSlug) {
      invalidRows.push({ rowNumber, valid: false, errors });
      return;
    }

    seenTeamIds.add(teamId);
    seenRefs.add(registrationRef);

    const extraEmailsRaw = String(row[mapping.memberEmails] ?? '')
      .split(/[;,]/)
      .map((e) => normalizeEmail(e))
      .filter(Boolean);

    const members: RegistrationMemberEntry[] = [
      {
        email: leaderEmail,
        fullName: leaderName,
        isLeader: true,
        requiresVerification: false,
      },
    ];

    extraEmailsRaw.forEach((email, mIdx) => {
      if (email === leaderEmail) return;
      members.push({
        email,
        fullName: `Member ${mIdx + 2}`,
        isLeader: false,
        requiresVerification: !isValidEmail(email),
      });
    });

    validRecords.push({
      registrationRef,
      teamId,
      teamName,
      institution,
      trackSlug,
      leaderEmail,
      members,
      status: 'received',
      importBatchId,
    });
  });

  return {
    headers,
    totalRows: rows.length,
    validRecords,
    invalidRows,
  };
}
