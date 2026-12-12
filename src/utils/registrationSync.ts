import type { RegistrationRecord, SyncRunSummary } from '@/types/portal';
import {
  inferColumnMapping,
  normalizeEmail,
  parseCsvText,
  validateImportRows,
} from '@/utils/registrationImport';

function fnv1aHex(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Generates a stable source identifier independent of spreadsheet row index or timestamp.
 * Uses explicit external response/registration reference when present, otherwise a deterministic
 * hash of normalized leaderEmail + teamName.
 */
export function computeSourceIdentifier(
  registrationRef: string | undefined,
  leaderEmail: string,
  teamName: string,
): string {
  const cleanedRef = (registrationRef ?? '').trim().toUpperCase();
  if (cleanedRef) {
    return `ref:${cleanedRef}`;
  }
  const key = `${normalizeEmail(leaderEmail)}::${teamName.trim().toLowerCase()}`;
  return `hash:${fnv1aHex(key)}`;
}

/**
 * Computes a deterministic fingerprint over normalized mutable source fields
 * so repeated syncs detect unchanged vs modified source responses.
 */
export function computeRegistrationFingerprint(
  record: Pick<
    RegistrationRecord,
    | 'teamName'
    | 'institution'
    | 'trackSlug'
    | 'leaderName'
    | 'leaderEmail'
    | 'leaderPhone'
    | 'branch'
    | 'yearOfStudy'
    | 'declaredTeamSize'
    | 'totalFeeInr'
    | 'paymentUtr'
    | 'paymentScreenshotUrl'
    | 'declarationAccepted'
    | 'members'
  >,
): string {
  const canonical = JSON.stringify({
    teamName: record.teamName.trim(),
    institution: (record.institution ?? '').trim(),
    trackSlug: record.trackSlug,
    leaderName: (record.leaderName ?? '').trim(),
    leaderEmail: normalizeEmail(record.leaderEmail),
    leaderPhone: (record.leaderPhone ?? '').trim(),
    branch: (record.branch ?? '').trim(),
    yearOfStudy: (record.yearOfStudy ?? '').trim(),
    declaredTeamSize: record.declaredTeamSize ?? record.members?.length ?? 1,
    totalFeeInr: record.totalFeeInr ?? null,
    paymentUtr: (record.paymentUtr ?? '').trim().toUpperCase(),
    paymentScreenshotUrl: (record.paymentScreenshotUrl ?? '').trim(),
    declarationAccepted: record.declarationAccepted ?? null,
    members: (record.members ?? [])
      .map((m) => `${normalizeEmail(m.email)}:${m.fullName.trim()}:${m.isLeader ? '1' : '0'}`)
      .sort(),
  });
  return fnv1aHex(canonical);
}

export interface SyntheticSyncBatch {
  id: 'initial' | 'incremental';
  label: string;
  description: string;
  csv: string;
}

export const SYNTHETIC_SYNC_BATCHES: SyntheticSyncBatch[] = [
  {
    id: 'initial',
    label: 'Synthetic Batch A — Initial (3 teams)',
    description: 'Solo clean entry, 2-member Networking entry, and 1 incomplete AI entry.',
    csv: [
      'Timestamp,Team Name,Team Size,Domain,Leader Name,Leader Email,Leader Phone,College / University,Branch,Year,Member 2 Name,Member 2 Email,Total Registration Fee,UPI Transaction ID / UTR,Payment Screenshot,Declaration',
      '2027-01-14T09:00:00Z,Sync Solo Vanguards,1,Cybersecurity,Arjun Synthetic,arjun.sync@example.test,9800010001,KLH University,CSE,3rd,,,450,UTRSYNC3001,https://drive.google.com/file/d/sync1,Yes',
      '2027-01-14T09:05:00Z,Sync Packet Mesh,2,Networking,Meera Synthetic,meera.sync@example.test,9800010002,KLH University,ECE,2nd,Rohan Synthetic,rohan.sync@example.test,900,UTRSYNC3002,https://drive.google.com/file/d/sync2,Yes',
      '2027-01-14T09:10:00Z,Sync Neural Draft,2,Artificial Intelligence,Kavya Synthetic,kavya.sync@example.test,,KLH University,CSE,4th,Vikram Synthetic,vikram.sync@example.test,,,,Yes',
    ].join('\n'),
  },
  {
    id: 'incremental',
    label: 'Synthetic Batch B — Incremental (+1 new, 1 modified)',
    description:
      'Includes unchanged teams, 1 modified response (Sync Neural Draft updated with UTR & phone), and 1 newly appended team.',
    csv: [
      'Timestamp,Team Name,Team Size,Domain,Leader Name,Leader Email,Leader Phone,College / University,Branch,Year,Member 2 Name,Member 2 Email,Total Registration Fee,UPI Transaction ID / UTR,Payment Screenshot,Declaration',
      '2027-01-14T09:00:00Z,Sync Solo Vanguards,1,Cybersecurity,Arjun Synthetic,arjun.sync@example.test,9800010001,KLH University,CSE,3rd,,,450,UTRSYNC3001,https://drive.google.com/file/d/sync1,Yes',
      '2027-01-14T09:05:00Z,Sync Packet Mesh,2,Networking,Meera Synthetic,meera.sync@example.test,9800010002,KLH University,ECE,2nd,Rohan Synthetic,rohan.sync@example.test,900,UTRSYNC3002,https://drive.google.com/file/d/sync2,Yes',
      '2027-01-14T09:10:00Z,Sync Neural Draft,2,Artificial Intelligence,Kavya Synthetic,kavya.sync@example.test,9800010003,KLH University,CSE,4th,Vikram Synthetic,vikram.sync@example.test,900,UTRSYNC3003,https://drive.google.com/file/d/sync3,Yes',
      '2027-01-14T11:30:00Z,Sync Quantum Guard,2,Cybersecurity,Tara Synthetic,tara.sync@example.test,9800010004,KLH University,IT,3rd,Dev Synthetic,dev.sync@example.test,900,UTRSYNC3004,https://drive.google.com/file/d/sync4,Yes',
    ].join('\n'),
  },
];

export function parseSyntheticSyncCsv(csv: string): Record<string, string>[] {
  return parseCsvText(csv).rows;
}

export function previewSyncLocally(
  rows: Record<string, string>[],
  existingRecords: RegistrationRecord[],
): SyncRunSummary {
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  const mapping = inferColumnMapping(headers);
  const parsed = validateImportRows(rows, mapping, []);

  let newCount = 0;
  let unchangedCount = 0;
  let updatedCount = 0;
  let conflictCount = 0;
  let incompleteCount = 0;

  for (const candidate of parsed.validRecords) {
    const sourceId = computeSourceIdentifier(
      candidate.registrationRef,
      candidate.leaderEmail,
      candidate.teamName,
    );
    const fingerprint = computeRegistrationFingerprint(candidate);
    if (candidate.isIncomplete) incompleteCount += 1;

    const existing = existingRecords.find(
      (r) =>
        (r.sourceId && r.sourceId === sourceId) ||
        r.registrationRef.toUpperCase() === candidate.registrationRef.toUpperCase() ||
        r.teamId.toUpperCase() === candidate.teamId.toUpperCase(),
    );

    if (!existing) {
      newCount += 1;
    } else if (existing.sourceFingerprint === fingerprint) {
      unchangedCount += 1;
    } else if (
      existing.status === 'confirmed' ||
      existing.paymentVerificationStatus === 'verified'
    ) {
      conflictCount += 1;
    } else {
      updatedCount += 1;
    }
  }

  return {
    totalSourceRows: rows.length,
    newCount,
    unchangedCount,
    updatedCount,
    conflictCount,
    incompleteCount,
    rejectedCount: parsed.invalidRows.length,
    failedCount: 0,
  };
}
