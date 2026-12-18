import { describe, expect, it } from 'vitest';
import {
  buildOfflineAttendanceRosterCsv,
  buildRegistrationCsvExport,
  computeRegistrationStats,
  createRegistrationBackupPayload,
  DEFAULT_COLUMN_MAPPING,
  inferColumnMapping,
  parseCsvText,
  planOfflineCheckInReconciliation,
  sanitizeCsvCell,
  validateImportRows,
  validateRegistrationBackupPayload,
} from '@/utils/registrationImport';
import {
  computeRegistrationFingerprint,
  computeSourceIdentifier,
  parseSyntheticSyncCsv,
  previewSyncLocally,
  SYNTHETIC_SYNC_BATCHES,
} from '@/utils/registrationSync';
import type { RegistrationRecord, TeamRecord } from '@/types/portal';

describe('registrationImport', () => {
  it('parses valid CSV rows and flags invalid email/track rows', () => {
    const csv = [
      'registrationRef,teamId,teamName,institution,track,leaderEmail,leaderName,memberEmails',
      'REG-2027-001,TEAM-A1,Cyber Owls,KLH University,Cybersecurity,leader@example.test,Aarav,m2@example.test;m3@example.test',
      'REG-2027-002,TEAM-A2,Bad Track Team,KLH,Quantum,bad-email,User,',
    ].join('\n');

    const parsed = parseCsvText(csv);
    expect(parsed.rows).toHaveLength(2);

    const preview = validateImportRows(parsed.rows, DEFAULT_COLUMN_MAPPING);
    expect(preview.validRecords).toHaveLength(1);
    expect(preview.invalidRows).toHaveLength(1);
    expect(preview.validRecords[0].trackSlug).toBe('cybersecurity');
    expect(preview.validRecords[0].members).toHaveLength(3);
  });

  it('infers Google Form headers, supports solo & multi-member teams, flags repeated UTR/email/fee mismatch, and skips idempotent duplicates', () => {
    const csv = [
      'Timestamp,Team Name,Team Size,Domain,Leader Name,Leader Email,Leader Phone,College / University,Branch,Year,Member 2 Name,Member 2 Email,Total Registration Fee,UPI Transaction ID / UTR,Payment Screenshot,Declaration',
      '2027-01-10T10:00:00Z,Solo Cipher,1,Cybersecurity,Riya,riya@example.test,9876543210,KLH University,CSE,3rd,,,450,UTR1001,https://drive.google.com/file/d/1,Yes',
      '2027-01-10T10:05:00Z,Net Runners,2,Networking,Karan,karan@example.test,9876543211,KLH University,IT,2nd,Mira,mira@example.test,500,UTR1001,https://drive.google.com/file/d/2,Yes',
      '2027-01-10T10:10:00Z,AI Sparks,2,Artificial Intelligence,Neha,neha@example.test,,KLH University,CSE,4th,Mira Duplicate,mira@example.test,,,,Yes',
    ].join('\n');

    const parsed = parseCsvText(csv);
    const mapping = inferColumnMapping(parsed.headers);
    const preview = validateImportRows(parsed.rows, mapping);

    expect(preview.validRecords).toHaveLength(3);
    expect(preview.summary.acceptedClean).toBe(1);
    expect(preview.summary.flaggedForReview).toBe(2);

    // Row 2 has repeated UTR1001 and fee 500 != 900
    const netRunners = preview.validRecords[1];
    expect(netRunners.reviewFlags).toContain('repeated_utr');
    expect(netRunners.reviewFlags).toContain('fee_mismatch');
    expect(netRunners.paymentVerificationStatus).toBe('flagged');
    expect(netRunners.expectedFeeInr).toBe(900);

    // Row 3 has duplicate email mira@example.test + missing UTR, screenshot, phone
    const aiSparks = preview.validRecords[2];
    expect(aiSparks.reviewFlags).toContain('duplicate_email');
    expect(aiSparks.reviewFlags).toContain('missing_utr');
    expect(aiSparks.reviewFlags).toContain('missing_screenshot');
    expect(aiSparks.reviewFlags).toContain('missing_phone');
    expect(aiSparks.isIncomplete).toBe(true);

    // Idempotent re-import against already-imported records skips all 3
    const existing: RegistrationRecord[] = preview.validRecords.map((r, i) => ({
      ...r,
      id: `doc-${i}`,
      createdAt: '2027-01-10T10:20:00Z',
      updatedAt: '2027-01-10T10:20:00Z',
    }));
    const reimport = validateImportRows(parsed.rows, mapping, existing);
    expect(reimport.validRecords).toHaveLength(0);
    expect(reimport.summary.duplicateSkipped).toBe(3);
  });

  it('computes independent registration statistics accurately', () => {
    const records: RegistrationRecord[] = [
      {
        id: '1',
        registrationRef: 'REG-1',
        teamId: 'TEAM-1',
        teamName: 'Solo Alpha',
        institution: 'KLH',
        trackSlug: 'cybersecurity',
        leaderEmail: 'a@example.test',
        members: [{ email: 'a@example.test', fullName: 'A', isLeader: true, requiresVerification: true }],
        status: 'confirmed',
        paymentVerificationStatus: 'verified',
        reviewFlags: [],
        isIncomplete: false,
        createdAt: '2027-01-10T00:00:00Z',
        updatedAt: '2027-01-10T00:00:00Z',
      },
      {
        id: '2',
        registrationRef: 'REG-2',
        teamId: 'TEAM-2',
        teamName: 'Duo Beta',
        institution: 'KLH',
        trackSlug: 'networking',
        leaderEmail: 'b@example.test',
        members: [
          { email: 'b@example.test', fullName: 'B', isLeader: true, requiresVerification: true },
          { email: 'c@example.test', fullName: 'C', isLeader: false, requiresVerification: true },
        ],
        status: 'received',
        paymentVerificationStatus: 'flagged',
        reviewFlags: ['repeated_utr'],
        isIncomplete: true,
        createdAt: '2027-01-10T00:00:00Z',
        updatedAt: '2027-01-10T00:00:00Z',
      },
    ];

    const stats = computeRegistrationStats(records);
    expect(stats.totalTeams).toBe(2);
    expect(stats.totalParticipants).toBe(3);
    expect(stats.approvedTeams).toBe(1);
    expect(stats.approvedParticipants).toBe(1);
    expect(stats.pendingTeams).toBe(1);
    expect(stats.paymentVerifiedTeams).toBe(1);
    expect(stats.paymentFlaggedTeams).toBe(1);
    expect(stats.incompleteTeams).toBe(1);
    expect(stats.flaggedTeams).toBe(1);
    expect(stats.soloTeams).toBe(1);
    expect(stats.multiMemberTeams).toBe(1);
    expect(stats.domainCounts.cybersecurity.approvedTeams).toBe(1);
    expect(stats.domainCounts.networking.participants).toBe(2);
  });

  it('escapes formula injection in CSV exports and supports all export modes', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(sanitizeCsvCell('+SUM(A1)')).toBe('"\'+SUM(A1)"');
    expect(sanitizeCsvCell('-1+1')).toBe('"\'-1+1"');
    expect(sanitizeCsvCell('@malicious')).toBe('"\'@malicious"');
    expect(sanitizeCsvCell('  =1+1')).toBe('"\'  =1+1"');
    expect(sanitizeCsvCell('\t+CMD()')).toBe('"\'\t+CMD()"');
    expect(sanitizeCsvCell('\n@SUM(A1)')).toBe('"\'\n@SUM(A1)"');
    expect(sanitizeCsvCell('\u0000=evil')).toBe('"\'\u0000=evil"');

    const records: RegistrationRecord[] = [
      {
        id: '1',
        registrationRef: 'REG-1',
        teamId: 'TEAM-1',
        teamName: '=EvilTeam',
        institution: 'KLH',
        trackSlug: 'artificial-intelligence',
        leaderEmail: 'lead@example.test',
        leaderPhone: '9999999999',
        paymentUtr: 'UTR999',
        members: [{ email: 'lead@example.test', fullName: 'Lead', isLeader: true, requiresVerification: true }],
        status: 'confirmed',
        paymentVerificationStatus: 'verified',
        reviewFlags: [],
        isIncomplete: false,
        createdAt: '2027-01-10T00:00:00Z',
        updatedAt: '2027-01-10T00:00:00Z',
      },
    ];

    const master = buildRegistrationCsvExport('master', records);
    expect(master.csv).toContain('"\'=EvilTeam"');
    expect(master.csv).toContain('"UTR999"');

    const domainCsv = buildRegistrationCsvExport('domain_wise', records);
    expect(domainCsv.csv).toContain('"artificial-intelligence","1","1","1","1"');
    expect(domainCsv.csv).not.toContain('UTR999');
    expect(domainCsv.csv).not.toContain('lead@example.test');

    const summaryCsv = buildRegistrationCsvExport('summary_stats', records);
    expect(summaryCsv.csv).toContain('"Total Imported Teams","1"');
    expect(summaryCsv.csv).not.toContain('UTR999');
    expect(summaryCsv.csv).not.toContain('9999999999');
  });

  it('validates registration backup payloads for non-destructive merge recovery', () => {
    const existing: RegistrationRecord[] = [
      {
        id: '1',
        registrationRef: 'REG-1',
        teamId: 'TEAM-1',
        teamName: 'Existing Team',
        institution: 'KLH',
        trackSlug: 'cybersecurity',
        leaderEmail: 'a@example.test',
        members: [
          { email: 'a@example.test', fullName: 'A', isLeader: true, requiresVerification: true },
        ],
        status: 'confirmed',
        createdAt: '2027-01-10T00:00:00Z',
        updatedAt: '2027-01-10T00:00:00Z',
      },
    ];
    const missingRecord: RegistrationRecord = {
      ...existing[0],
      id: '2',
      registrationRef: 'REG-2',
      teamId: 'TEAM-2',
      teamName: 'Recovered Team',
      leaderEmail: 'b@example.test',
    };

    const backup = createRegistrationBackupPayload([...existing, missingRecord], 'super@example.test');
    const validated = validateRegistrationBackupPayload(JSON.stringify(backup), existing);
    expect(validated.valid).toBe(true);
    expect(validated.alreadyPresentCount).toBe(1);
    expect(validated.newRecordsToRestore).toHaveLength(1);
    expect(validated.newRecordsToRestore[0].teamId).toBe('TEAM-2');

    const bad = validateRegistrationBackupPayload('{"schemaVersion":"1.0"}', existing);
    expect(bad.valid).toBe(false);

    // Conflicting registrationRef matching an existing record with a different teamId must not duplicate
    const conflictingRecord: RegistrationRecord = {
      ...existing[0],
      id: '3',
      registrationRef: 'REG-1',
      teamId: 'TEAM-CONFLICT',
      teamName: 'Conflicting Team',
    };
    const conflictBackup = createRegistrationBackupPayload([conflictingRecord], 'super@example.test');
    const conflictCheck = validateRegistrationBackupPayload(JSON.stringify(conflictBackup), existing);
    expect(conflictCheck.valid).toBe(true);
    expect(conflictCheck.alreadyPresentCount).toBe(1);
    expect(conflictCheck.newRecordsToRestore).toHaveLength(0);
  });

  it('builds PII-free offline attendance roster and reconciles check-ins without duplicates', () => {
    const teams: TeamRecord[] = [
      {
        teamId: 'TEAM-A',
        teamName: 'Alpha',
        institution: 'KLH',
        trackSlug: 'cybersecurity',
        leaderEmail: 'secret@example.test',
        memberUids: ['u1'],
        memberEmails: ['secret@example.test'],
        registrationStatus: 'confirmed',
        profileCompleted: true,
        venueRoom: 'Bay 1',
        checkedIn: true,
        checkedInAt: '2027-01-23T08:00:00Z',
        updatedAt: '2027-01-23T08:00:00Z',
      },
      {
        teamId: 'TEAM-B',
        teamName: 'Beta',
        institution: 'KLH',
        trackSlug: 'networking',
        leaderEmail: 'beta@example.test',
        memberUids: ['u2'],
        memberEmails: ['beta@example.test'],
        registrationStatus: 'confirmed',
        profileCompleted: true,
        venueRoom: 'Bay 2',
        checkedIn: false,
        updatedAt: '2027-01-23T08:00:00Z',
      },
    ];

    const roster = buildOfflineAttendanceRosterCsv(teams);
    expect(roster.csv).toContain('"TEAM-A"');
    expect(roster.csv).not.toContain('secret@example.test');
    expect(roster.csv).not.toContain('beta@example.test');

    const plan = planOfflineCheckInReconciliation(
      [
        { teamId: 'TEAM-A', checkedIn: 'yes', checkedInAt: '2027-01-23T09:00:00Z' },
        { teamId: 'TEAM-B', checkedIn: 'yes', checkedInAt: '2027-01-23T09:05:00Z' },
        { teamId: 'TEAM-UNKNOWN', checkedIn: 'yes', checkedInAt: '2027-01-23T09:10:00Z' },
      ],
      teams,
    );
    expect(plan.toCheckIn).toHaveLength(1);
    expect(plan.toCheckIn[0].teamId).toBe('TEAM-B');
    expect(plan.alreadyCheckedInSkipped).toEqual(['TEAM-A']);
    expect(plan.unknownTeamIds).toEqual(['TEAM-UNKNOWN']);
  });

  it('computes stable source identifiers, response fingerprints, and local sync previews', () => {
    const id1 = computeSourceIdentifier('REG-2027-900', 'Lead@Example.Test', 'Alpha');
    const id2 = computeSourceIdentifier('reg-2027-900', 'lead@example.test', 'Alpha');
    expect(id1).toBe(id2);
    expect(id1).toBe('ref:REG-2027-900');

    const hashId1 = computeSourceIdentifier('', 'Lead@Example.Test', 'Alpha');
    const hashId2 = computeSourceIdentifier('', 'lead@example.test', 'alpha');
    expect(hashId1).toBe(hashId2);
    expect(hashId1.startsWith('hash:')).toBe(true);

    const fp1 = computeRegistrationFingerprint({
      teamName: 'Sync Team',
      institution: 'KLH',
      trackSlug: 'cybersecurity',
      leaderName: 'Lead',
      leaderEmail: 'lead@example.test',
      leaderPhone: '9876543210',
      paymentUtr: 'UTR1',
      members: [{ email: 'lead@example.test', fullName: 'Lead', isLeader: true, requiresVerification: true }],
    });
    const fp2 = computeRegistrationFingerprint({
      teamName: 'Sync Team',
      institution: 'KLH',
      trackSlug: 'cybersecurity',
      leaderName: 'Lead',
      leaderEmail: 'LEAD@EXAMPLE.TEST',
      leaderPhone: '9876543210',
      paymentUtr: 'utr1',
      members: [{ email: 'lead@example.test', fullName: 'Lead', isLeader: true, requiresVerification: true }],
    });
    expect(fp1).toBe(fp2);

    const initialRows = parseSyntheticSyncCsv(SYNTHETIC_SYNC_BATCHES[0].csv);
    const preview = previewSyncLocally(initialRows, []);
    expect(preview.totalSourceRows).toBe(3);
    expect(preview.newCount).toBe(3);
    expect(preview.incompleteCount).toBe(1);
    expect(preview.rejectedCount).toBe(0);
  });

  it('parses the exact live Google Form Sheet schema with duplicate conditional member headers', () => {
    const csv = [
      'Timestamp,Team Name,Domain,Team Leader Name,Team Leader Email,Team Leader Phone Number,College / University,Team Size,Member 2 Name,Member 2 Email,Member 2 Name,Member 2 Email,Member 3 Name,Member 3 Email,Member 2 Name,Member 2 Email,Member 3 Name,Member 3 Email,Member 4 Name,Member 4 Email,Payment UTR,Payment Screenshot,Declaration',
      '2026-12-18T10:00:00Z,Live Schema Duo,Cybersecurity,Asha Live,asha.live@example.test,9876543210,KLH University,2 Members,Bala Live,bala.live@example.test,,,,,,,,,,,UTR2027LIVE01,https://drive.google.com/file/d/live1,Yes',
      '2026-12-18T10:05:00Z,Live Schema Trio,Artificial Intelligence,Chitra Live,chitra.live@example.test,9876543211,KLH University,3 Members,,,Deepa Live,deepa.live@example.test,Esha Live,esha.live@example.test,,,,,,,UTR2027LIVE02,https://drive.google.com/file/d/live2,Yes',
    ].join('\n');

    const parsed = parseCsvText(csv);
    const mapping = inferColumnMapping(parsed.headers);
    const preview = validateImportRows(parsed.rows, mapping);

    expect(preview.invalidRows).toHaveLength(0);
    expect(preview.validRecords).toHaveLength(2);
    expect(preview.validRecords[0].leaderPhone).toBe('9876543210');
    expect(preview.validRecords[0].declaredTeamSize).toBe(2);
    expect(preview.validRecords[0].members).toHaveLength(2);
    expect(preview.validRecords[0].members[1].email).toBe('bala.live@example.test');
    expect(preview.validRecords[1].members).toHaveLength(3);
    expect(preview.validRecords[1].members[2].email).toBe('esha.live@example.test');
  });
});
