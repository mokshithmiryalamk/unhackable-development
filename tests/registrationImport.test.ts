import { describe, expect, it } from 'vitest';
import {
  DEFAULT_COLUMN_MAPPING,
  parseCsvText,
  validateImportRows,
} from '../src/utils/registrationImport';

describe('Registration CSV import & validation', () => {
  it('parses valid CSV rows, normalizes emails, and flags missing/invalid rows', () => {
    const csv = [
      'registrationRef,teamId,teamName,institution,track,leaderEmail,leaderName,memberEmails',
      'UNH-001,TEAM-01,Cyber Alpha,KLH University,Cybersecurity,Leader@Example.EDU,Leader One,m2@example.edu; m3@example.edu',
      'UNH-002,TEAM-01,Duplicate Team,KLH University,Networking,dup@example.edu,Leader Two,',
      ',TEAM-03,Missing Ref,KLH University,AI,bad-email,Leader Three,',
    ].join('\n');

    const { rows } = parseCsvText(csv);
    expect(rows).toHaveLength(3);

    const preview = validateImportRows(rows, DEFAULT_COLUMN_MAPPING, 'batch-1');
    expect(preview.validRecords).toHaveLength(1);
    expect(preview.validRecords[0].leaderEmail).toBe('leader@example.edu');
    expect(preview.validRecords[0].members).toHaveLength(3);
    expect(preview.invalidRows).toHaveLength(2);
    expect(preview.invalidRows[0].errors.some((e) => e.includes('Duplicate Team ID'))).toBe(true);
    expect(preview.invalidRows[1].errors.length).toBeGreaterThanOrEqual(2);
  });
});
