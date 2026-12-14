import { describe, expect, it } from 'vitest';
import {
  buildRegistrationCsvExport,
  computeRegistrationStats,
  createRegistrationBackupPayload,
  inferColumnMapping,
  validateImportRows,
  validateRegistrationBackupPayload,
} from '@/utils/registrationImport';
import { previewSyncLocally } from '@/utils/registrationSync';
import type { RegistrationRecord } from '@/types/portal';

function generateSyntheticRows(targetParticipants: number): Record<string, string>[] {
  const rows: Record<string, string>[] = [];
  let pax = 0;
  let idx = 1;
  const tracks = ['Cybersecurity', 'Networking', 'Artificial Intelligence'];

  while (pax < targetParticipants) {
    const remaining = targetParticipants - pax;
    const size = Math.min(4, Math.max(1, remaining >= 4 ? 4 : remaining));
    rows.push({
      'Team Name': `Capacity Team ${idx}`,
      'Team Size': String(size),
      Domain: tracks[idx % tracks.length],
      'Leader Name': `Leader ${idx}`,
      'Leader Email': `cap.lead.${idx}@example.test`,
      'Leader Phone': `98000${String(idx).padStart(5, '0')}`,
      'College / University': 'KLH University',
      Branch: 'CSE',
      Year: '3rd',
      'Member 2 Name': size >= 2 ? `Member 2-${idx}` : '',
      'Member 2 Email': size >= 2 ? `cap.m2.${idx}@example.test` : '',
      'Member 3 Name': size >= 3 ? `Member 3-${idx}` : '',
      'Member 3 Email': size >= 3 ? `cap.m3.${idx}@example.test` : '',
      'Member 4 Name': size >= 4 ? `Member 4-${idx}` : '',
      'Member 4 Email': size >= 4 ? `cap.m4.${idx}@example.test` : '',
      'Total Registration Fee': String(size * 450),
      'UPI Transaction ID / UTR': `UTRCAP${String(idx).padStart(6, '0')}`,
      'Payment Screenshot': `https://drive.google.com/file/d/cap${idx}`,
      Declaration: 'Yes',
    });
    pax += size;
    idx += 1;
  }

  return rows;
}

describe('Synthetic Capacity Planning Scenarios (250, 500, 1000, 2000 participants)', () => {
  for (const targetParticipants of [250, 500, 1000, 2000]) {
    it(`processes ${targetParticipants} synthetic participants cleanly within interactive budget`, () => {
      const rows = generateSyntheticRows(targetParticipants);
      const mapping = inferColumnMapping(Object.keys(rows[0]));

      const t0 = performance.now();
      const preview = validateImportRows(rows, mapping);
      const tImport = performance.now() - t0;

      const records: RegistrationRecord[] = preview.validRecords.map((r, i) => ({
        ...r,
        id: `cap-${i}`,
        createdAt: '2027-01-15T00:00:00Z',
        updatedAt: '2027-01-15T00:00:00Z',
      }));

      const t1 = performance.now();
      const stats = computeRegistrationStats(records);
      const tStats = performance.now() - t1;

      const t2 = performance.now();
      const csvOut = buildRegistrationCsvExport('master', records);
      const tCsv = performance.now() - t2;

      const t3 = performance.now();
      const backup = createRegistrationBackupPayload(records, 'super@example.test');
      const validated = validateRegistrationBackupPayload(
        JSON.stringify(backup),
        records.slice(0, Math.floor(records.length / 2)),
      );
      const tBackup = performance.now() - t3;

      const t4 = performance.now();
      const syncPreview = previewSyncLocally(rows, records);
      const tSyncPreview = performance.now() - t4;

      expect(stats.totalParticipants).toBe(targetParticipants);
      expect(csvOut.csv.length).toBeGreaterThan(0);
      expect(validated.valid).toBe(true);
      expect(validated.newRecordsToRestore.length).toBe(
        records.length - Math.floor(records.length / 2),
      );
      expect(syncPreview.totalSourceRows).toBe(rows.length);

      const totalMs = tImport + tStats + tCsv + tBackup + tSyncPreview;
      console.log(
        `[CAP-${targetParticipants}] teams=${rows.length} import=${tImport.toFixed(1)}ms stats=${tStats.toFixed(1)}ms csv=${tCsv.toFixed(1)}ms backup=${tBackup.toFixed(1)}ms syncPreview=${tSyncPreview.toFixed(1)}ms total=${totalMs.toFixed(1)}ms`,
      );
      expect(totalMs).toBeLessThan(2000);
    });
  }
});
