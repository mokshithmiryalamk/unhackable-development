import type {
  PaymentVerificationStatus,
  RegistrationMemberEntry,
  RegistrationRecord,
  TeamRecord,
  TrackSlug,
} from '@/types/portal';

export const REGISTRATION_FEE_PER_PARTICIPANT_INR = 450;
export const MIN_TEAM_SIZE = 1;
export const MAX_TEAM_SIZE = 4;

export interface ColumnMapping {
  registrationRef: string;
  teamId: string;
  teamName: string;
  institution: string;
  track: string;
  leaderEmail: string;
  leaderName: string;
  memberEmails: string;
  teamSize?: string;
  leaderPhone?: string;
  emergencyContact?: string;
  branch?: string;
  yearOfStudy?: string;
  memberNames?: string;
  member2Name?: string;
  member2Email?: string;
  member3Name?: string;
  member3Email?: string;
  member4Name?: string;
  member4Email?: string;
  totalFeeInr?: string;
  paymentUtr?: string;
  paymentScreenshotUrl?: string;
  declarationAccepted?: string;
  submittedAt?: string;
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
  teamSize: 'teamSize',
  leaderPhone: 'leaderPhone',
  emergencyContact: 'emergencyContact',
  branch: 'branch',
  yearOfStudy: 'yearOfStudy',
  memberNames: 'memberNames',
  member2Name: 'member2Name',
  member2Email: 'member2Email',
  member3Name: 'member3Name',
  member3Email: 'member3Email',
  member4Name: 'member4Name',
  member4Email: 'member4Email',
  totalFeeInr: 'totalFeeInr',
  paymentUtr: 'paymentUtr',
  paymentScreenshotUrl: 'paymentScreenshotUrl',
  declarationAccepted: 'declarationAccepted',
  submittedAt: 'submittedAt',
};

const HEADER_ALIASES: Record<keyof ColumnMapping, string[]> = {
  registrationRef: ['registrationref', 'ref', 'registrationid', 'responseid'],
  teamId: ['teamid', 'teamcode'],
  teamName: ['teamname', 'team'],
  institution: ['institution', 'college', 'university', 'collegeuniversity'],
  track: ['track', 'domain', 'stream', 'category'],
  leaderEmail: ['leaderemail', 'teamleaderemail', 'email', 'emailaddress'],
  leaderName: ['leadername', 'teamleadername', 'leadname'],
  memberEmails: ['memberemails', 'additionalmemberemails', 'teammates'],
  teamSize: ['teamsize', 'memberscount', 'size'],
  leaderPhone: [
    'leaderphone',
    'teamleaderphonenumber',
    'phone',
    'phonenumber',
    'mobile',
    'contactnumber',
  ],
  emergencyContact: ['emergencycontact', 'emergencyphone', 'emergencynumber', 'guardianphone'],
  branch: ['branch', 'department', 'branchyear'],
  yearOfStudy: ['yearofstudy', 'year', 'semester'],
  memberNames: ['membernames', 'additionalmembernames'],
  member2Name: ['member2name', 'teammate2name'],
  member2Email: ['member2email', 'teammate2email'],
  member3Name: ['member3name', 'teammate3name'],
  member3Email: ['member3email', 'teammate3email'],
  member4Name: ['member4name', 'teammate4name'],
  member4Email: ['member4email', 'teammate4email'],
  totalFeeInr: ['totalfeeinr', 'totalregistrationfee', 'totalfee', 'fee', 'amountpaid'],
  paymentUtr: [
    'paymentutr',
    'utr',
    'upitransactionid',
    'upitransactionidutr',
    'transactionid',
    'utrnumber',
  ],
  paymentScreenshotUrl: ['paymentscreenshoturl', 'paymentscreenshot', 'screenshotlink', 'drivelink'],
  declarationAccepted: ['declarationaccepted', 'declaration'],
  submittedAt: ['submittedat', 'timestamp'],
};

function normalizeHeaderKey(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Automatically maps common Google Form or custom spreadsheet headers
 * onto the canonical ColumnMapping structure.
 */
export function inferColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = { ...DEFAULT_COLUMN_MAPPING };
  const normalizedToActual = new Map<string, string>();
  for (const h of headers) {
    normalizedToActual.set(normalizeHeaderKey(h), h);
  }

  for (const key of Object.keys(HEADER_ALIASES) as Array<keyof ColumnMapping>) {
    for (const alias of HEADER_ALIASES[key]) {
      const match = normalizedToActual.get(alias);
      if (match) {
        mapping[key] = match;
        break;
      }
    }
  }
  return mapping;
}

export interface ParsedImportPreview {
  totalRows: number;
  validRecords: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'>[];
  flaggedRecords: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'>[];
  duplicateRows: Array<{
    rowNumber: number;
    reason: string;
    existingTeamId?: string;
    raw: Record<string, string>;
  }>;
  invalidRows: Array<{ rowNumber: number; errors: string[]; raw: Record<string, string> }>;
  summary: {
    acceptedClean: number;
    flaggedForReview: number;
    incompleteCount: number;
    duplicateSkipped: number;
    rejectedInvalid: number;
  };
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function normalizeTrackSlug(raw: string): TrackSlug | null {
  const cleaned = raw.trim().toLowerCase().replace(/[_\s]+/g, '-');
  if (cleaned === 'cybersecurity' || cleaned === 'cyber-security' || cleaned === 'cyber') {
    return 'cybersecurity';
  }
  if (cleaned === 'networking' || cleaned === 'network') {
    return 'networking';
  }
  if (
    cleaned === 'artificial-intelligence' ||
    cleaned === 'ai' ||
    cleaned === 'ai-ml' ||
    cleaned === 'aiml'
  ) {
    return 'artificial-intelligence';
  }
  return null;
}

function normalizeUtr(raw: string | undefined): string {
  return (raw ?? '').trim().toUpperCase().replace(/\s+/g, '');
}

function parseFee(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/[^0-9.]/g, '');
  if (!digits) return undefined;
  const num = Number(digits);
  return Number.isFinite(num) ? num : undefined;
}

function parseTeamSize(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const match = raw.match(/\d+/);
  if (!match) return undefined;
  const num = Number(match[0]);
  return Number.isFinite(num) ? num : undefined;
}

function parseDeclaration(raw: string | undefined): boolean | undefined {
  if (raw === undefined || raw.trim() === '') return undefined;
  const lower = raw.trim().toLowerCase();
  return (
    lower === 'yes' ||
    lower === 'true' ||
    lower === '1' ||
    lower === 'accepted' ||
    lower === 'i agree' ||
    lower === 'agree'
  );
}

function stableShortHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

export function parseCsvText(csvText: string): {
  headers: string[];
  rows: Record<string, string>[];
} {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0);

  if (lines.length === 0) return { headers: [], rows: [] };
  const headers = splitCsvLine(lines[0]);
  const rows = lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      const val = values[idx] ?? '';
      // Preserve first non-empty cell when Google Forms creates duplicate conditional headers
      if (record[h] === undefined || (record[h] === '' && val !== '')) {
        record[h] = val;
      }
    });
    return record;
  });

  return { headers: Array.from(new Set(headers)), rows };
}

export async function parseSpreadsheetFile(
  file: File,
): Promise<{ headers: string[]; rows: Record<string, string>[] }> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.csv')) {
    const text = await file.text();
    return parseCsvText(text);
  }

  const XLSX = await import('xlsx');
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) return { headers: [], rows: [] };
  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' });
  if (matrix.length <= 1) return { headers: [], rows: [] };
  const rawHeaders = matrix[0].map((h) => String(h ?? '').trim());
  const rows = matrix
    .slice(1)
    .filter((row) => row.some((cell) => String(cell ?? '').trim() !== ''))
    .map((row) => {
      const out: Record<string, string> = {};
      rawHeaders.forEach((key, idx) => {
        if (!key) return;
        const val = String(row[idx] ?? '').trim();
        if (out[key] === undefined || (out[key] === '' && val !== '')) {
          out[key] = val;
        }
      });
      return out;
    });
  return { headers: Array.from(new Set(rawHeaders.filter(Boolean))), rows };
}

function getField(row: Record<string, string>, key: string | undefined): string {
  if (!key) return '';
  return (row[key] ?? '').trim();
}

export function validateImportRows(
  rows: Record<string, string>[],
  mapping: ColumnMapping = DEFAULT_COLUMN_MAPPING,
  existingRecords: RegistrationRecord[] = [],
): ParsedImportPreview {
  const validRecords: ParsedImportPreview['validRecords'] = [];
  const flaggedRecords: ParsedImportPreview['flaggedRecords'] = [];
  const duplicateRows: ParsedImportPreview['duplicateRows'] = [];
  const invalidRows: ParsedImportPreview['invalidRows'] = [];

  // Index existing records for idempotency, repeated emails, and repeated UTR checks
  const existingByRef = new Map<string, RegistrationRecord>();
  const existingByTeamId = new Map<string, RegistrationRecord>();
  const existingByLeaderAndTeam = new Map<string, RegistrationRecord>();
  const seenParticipantEmails = new Map<string, string>();
  const seenUtrs = new Map<string, string>();

  for (const rec of existingRecords) {
    if (rec.registrationRef) existingByRef.set(rec.registrationRef.trim().toUpperCase(), rec);
    if (rec.teamId) existingByTeamId.set(rec.teamId.trim().toUpperCase(), rec);
    existingByLeaderAndTeam.set(
      `${normalizeEmail(rec.leaderEmail)}::${rec.teamName.trim().toLowerCase()}`,
      rec,
    );
    for (const member of rec.members ?? []) {
      const email = normalizeEmail(member.email);
      if (email && !seenParticipantEmails.has(email)) {
        seenParticipantEmails.set(email, rec.teamId);
      }
    }
    const utr = normalizeUtr(rec.paymentUtr);
    if (utr && !seenUtrs.has(utr)) {
      seenUtrs.set(utr, rec.teamId);
    }
  }

  const nowIso = new Date().toISOString();

  rows.forEach((raw, idx) => {
    const rowNumber = idx + 2;
    const errors: string[] = [];

    const teamName = getField(raw, mapping.teamName);
    const institution = getField(raw, mapping.institution) || 'Unconfirmed Institution';
    const track = normalizeTrackSlug(getField(raw, mapping.track));
    const leaderEmail = normalizeEmail(getField(raw, mapping.leaderEmail));
    const leaderName = getField(raw, mapping.leaderName) || 'Team Leader';
    const leaderPhone = getField(raw, mapping.leaderPhone);
    const emergencyContact = getField(raw, mapping.emergencyContact);
    const branch = getField(raw, mapping.branch);
    const yearOfStudy = getField(raw, mapping.yearOfStudy);
    const declaredTeamSize = parseTeamSize(getField(raw, mapping.teamSize));
    const totalFeeInr = parseFee(getField(raw, mapping.totalFeeInr));
    const paymentUtr = normalizeUtr(getField(raw, mapping.paymentUtr));
    const paymentScreenshotUrl = getField(raw, mapping.paymentScreenshotUrl);
    const declarationAccepted = parseDeclaration(getField(raw, mapping.declarationAccepted));
    const submittedAt = getField(raw, mapping.submittedAt);

    let registrationRef = getField(raw, mapping.registrationRef);
    let teamId = getField(raw, mapping.teamId);

    if (!teamName) errors.push('Missing team name');
    if (!track) errors.push(`Invalid track/domain "${getField(raw, mapping.track)}"`);
    if (!isValidEmail(leaderEmail)) errors.push(`Invalid leader email "${leaderEmail}"`);

    // Generate deterministic identifiers if absent (e.g. raw Google Form export)
    if (!teamId && teamName && leaderEmail) {
      teamId = `TEAM-${stableShortHash(`${leaderEmail}:${teamName.toLowerCase()}`)}`;
    }
    if (!registrationRef && teamId) {
      registrationRef = `REG-2027-${teamId.replace(/^TEAM-/, '')}`;
    }

    // Collect additional members from comma/semicolon lists OR individual member2..4 columns
    const extraEmailsRaw = getField(raw, mapping.memberEmails);
    const extraNamesRaw = getField(raw, mapping.memberNames);
    const extraEmailList = extraEmailsRaw
      .split(/[;,]/)
      .map((item) => normalizeEmail(item))
      .filter((item) => item.length > 0 && item !== leaderEmail);
    const extraNameList = extraNamesRaw
      .split(/[;,]/)
      .map((item) => item.trim());

    const extraMembers: Array<{ email: string; fullName: string }> = extraEmailList.map(
      (email, mIdx) => ({
        email,
        fullName: extraNameList[mIdx] || `Member ${mIdx + 2}`,
      }),
    );

    const slotPairs: Array<[string | undefined, string | undefined, number]> = [
      [mapping.member2Name, mapping.member2Email, 2],
      [mapping.member3Name, mapping.member3Email, 3],
      [mapping.member4Name, mapping.member4Email, 4],
    ];
    for (const [nameKey, emailKey, slotNum] of slotPairs) {
      const mEmail = normalizeEmail(getField(raw, emailKey));
      const mName = getField(raw, nameKey);
      if (mEmail && mEmail !== leaderEmail && !extraMembers.some((m) => m.email === mEmail)) {
        extraMembers.push({
          email: mEmail,
          fullName: mName || `Member ${slotNum}`,
        });
      }
    }

    for (const extra of extraMembers) {
      if (!isValidEmail(extra.email)) {
        errors.push(`Invalid member email "${extra.email}"`);
      }
    }

    const totalMembers = 1 + extraMembers.length;
    if (totalMembers < MIN_TEAM_SIZE || totalMembers > MAX_TEAM_SIZE) {
      errors.push(`Team size ${totalMembers} outside allowed ${MIN_TEAM_SIZE}-${MAX_TEAM_SIZE} range`);
    }

    if (errors.length > 0 || !track) {
      invalidRows.push({ rowNumber, errors, raw });
      return;
    }

    // Idempotent re-import check against existing records
    const existingMatch =
      existingByRef.get(registrationRef.toUpperCase()) ||
      existingByTeamId.get(teamId.toUpperCase()) ||
      existingByLeaderAndTeam.get(`${leaderEmail}::${teamName.toLowerCase()}`);

    if (existingMatch) {
      duplicateRows.push({
        rowNumber,
        reason: `Already imported (${existingMatch.registrationRef} / ${existingMatch.teamId})`,
        existingTeamId: existingMatch.teamId,
        raw,
      });
      return;
    }

    const members: RegistrationMemberEntry[] = [
      {
        email: leaderEmail,
        fullName: leaderName,
        isLeader: true,
        requiresVerification: true,
        ...(leaderPhone ? { phone: leaderPhone } : {}),
        ...(institution ? { college: institution } : {}),
        ...(branch ? { branch } : {}),
        ...(yearOfStudy ? { yearOfStudy } : {}),
      },
      ...extraMembers.map((extra) => ({
        email: extra.email,
        fullName: extra.fullName,
        isLeader: false,
        requiresVerification: true,
        ...(institution ? { college: institution } : {}),
      })),
    ];

    const expectedFeeInr = members.length * REGISTRATION_FEE_PER_PARTICIPANT_INR;
    const reviewFlags: string[] = [];
    let duplicateOfTeamId: string | undefined;

    // Repeated participant email across different teams
    for (const member of members) {
      const priorTeam = seenParticipantEmails.get(member.email);
      if (priorTeam && priorTeam !== teamId) {
        if (!reviewFlags.includes('duplicate_email')) reviewFlags.push('duplicate_email');
        if (!duplicateOfTeamId) duplicateOfTeamId = priorTeam;
      } else {
        seenParticipantEmails.set(member.email, teamId);
      }
    }

    // Repeated UTR as review flag (not automatic proof of fraud)
    if (paymentUtr) {
      const priorUtrTeam = seenUtrs.get(paymentUtr);
      if (priorUtrTeam && priorUtrTeam !== teamId) {
        reviewFlags.push('repeated_utr');
        if (!duplicateOfTeamId) duplicateOfTeamId = priorUtrTeam;
      } else {
        seenUtrs.set(paymentUtr, teamId);
      }
    } else {
      reviewFlags.push('missing_utr');
    }

    if (!paymentScreenshotUrl) reviewFlags.push('missing_screenshot');
    if (!leaderPhone) reviewFlags.push('missing_phone');
    if (declarationAccepted === false) reviewFlags.push('declaration_missing');

    if (declaredTeamSize !== undefined && declaredTeamSize !== members.length) {
      reviewFlags.push('size_mismatch');
    }
    if (totalFeeInr !== undefined && totalFeeInr !== expectedFeeInr) {
      reviewFlags.push('fee_mismatch');
    }

    const isIncomplete = reviewFlags.some((flag) =>
      ['missing_utr', 'missing_screenshot', 'missing_phone', 'declaration_missing', 'size_mismatch'].includes(
        flag,
      ),
    );

    const paymentVerificationStatus: PaymentVerificationStatus = reviewFlags.includes('repeated_utr') ||
      reviewFlags.includes('fee_mismatch')
      ? 'flagged'
      : paymentUtr && paymentScreenshotUrl
        ? 'pending'
        : 'unverified';

    const record: Omit<RegistrationRecord, 'id' | 'createdAt' | 'updatedAt'> = {
      registrationRef,
      teamId,
      teamName,
      institution,
      trackSlug: track,
      leaderEmail,
      leaderName,
      ...(leaderPhone ? { leaderPhone } : {}),
      ...(emergencyContact ? { emergencyContact } : {}),
      college: institution,
      ...(branch ? { branch } : {}),
      ...(yearOfStudy ? { yearOfStudy } : {}),
      declaredTeamSize: declaredTeamSize ?? members.length,
      members,
      status: 'received',
      paymentVerificationStatus,
      expectedFeeInr,
      ...(totalFeeInr !== undefined ? { totalFeeInr } : {}),
      ...(paymentUtr ? { paymentUtr } : {}),
      ...(paymentScreenshotUrl ? { paymentScreenshotUrl } : {}),
      ...(declarationAccepted !== undefined ? { declarationAccepted } : {}),
      registrationSource: submittedAt ? 'google_form' : 'csv_import',
      importedAt: nowIso,
      reviewFlags,
      isIncomplete,
      ...(duplicateOfTeamId ? { duplicateOfTeamId } : {}),
    };

    validRecords.push(record);
    if (reviewFlags.length > 0) {
      flaggedRecords.push(record);
    }
  });

  return {
    totalRows: rows.length,
    validRecords,
    flaggedRecords,
    duplicateRows,
    invalidRows,
    summary: {
      acceptedClean: validRecords.filter((r) => (r.reviewFlags?.length ?? 0) === 0).length,
      flaggedForReview: flaggedRecords.length,
      incompleteCount: validRecords.filter((r) => r.isIncomplete).length,
      duplicateSkipped: duplicateRows.length,
      rejectedInvalid: invalidRows.length,
    },
  };
}

export interface DomainRegistrationStat {
  teams: number;
  participants: number;
  approvedTeams: number;
  approvedParticipants: number;
}

export interface RegistrationStatsSummary {
  totalTeams: number;
  totalParticipants: number;
  approvedTeams: number;
  approvedParticipants: number;
  pendingTeams: number;
  underVerificationTeams: number;
  waitlistedTeams: number;
  rejectedTeams: number;
  paymentVerifiedTeams: number;
  paymentFlaggedTeams: number;
  paymentUnverifiedOrPendingTeams: number;
  incompleteTeams: number;
  flaggedTeams: number;
  soloTeams: number;
  multiMemberTeams: number;
  domainCounts: Record<TrackSlug, DomainRegistrationStat>;
}

/**
 * Independently calculates registration statistics from master registration records,
 * distinguishing imported, approved, and payment-verified populations.
 */
export function computeRegistrationStats(records: RegistrationRecord[]): RegistrationStatsSummary {
  const domainCounts: Record<TrackSlug, DomainRegistrationStat> = {
    cybersecurity: { teams: 0, participants: 0, approvedTeams: 0, approvedParticipants: 0 },
    networking: { teams: 0, participants: 0, approvedTeams: 0, approvedParticipants: 0 },
    'artificial-intelligence': { teams: 0, participants: 0, approvedTeams: 0, approvedParticipants: 0 },
  };

  let totalParticipants = 0;
  let approvedTeams = 0;
  let approvedParticipants = 0;
  let pendingTeams = 0;
  let underVerificationTeams = 0;
  let waitlistedTeams = 0;
  let rejectedTeams = 0;
  let paymentVerifiedTeams = 0;
  let paymentFlaggedTeams = 0;
  let paymentUnverifiedOrPendingTeams = 0;
  let incompleteTeams = 0;
  let flaggedTeams = 0;
  let soloTeams = 0;
  let multiMemberTeams = 0;

  for (const r of records) {
    const memberCount = Math.max(r.members?.length ?? 0, 1);
    totalParticipants += memberCount;

    if (memberCount === 1) soloTeams += 1;
    else multiMemberTeams += 1;

    if (r.status === 'confirmed') {
      approvedTeams += 1;
      approvedParticipants += memberCount;
    } else if (r.status === 'received') {
      pendingTeams += 1;
    } else if (r.status === 'under_verification') {
      underVerificationTeams += 1;
    } else if (r.status === 'waitlisted') {
      waitlistedTeams += 1;
    } else if (r.status === 'rejected') {
      rejectedTeams += 1;
    }

    if (r.paymentVerificationStatus === 'verified') paymentVerifiedTeams += 1;
    else if (r.paymentVerificationStatus === 'flagged') paymentFlaggedTeams += 1;
    else paymentUnverifiedOrPendingTeams += 1;

    if (r.isIncomplete) incompleteTeams += 1;
    if ((r.reviewFlags?.length ?? 0) > 0) flaggedTeams += 1;

    const domain = domainCounts[r.trackSlug];
    if (domain) {
      domain.teams += 1;
      domain.participants += memberCount;
      if (r.status === 'confirmed') {
        domain.approvedTeams += 1;
        domain.approvedParticipants += memberCount;
      }
    }
  }

  return {
    totalTeams: records.length,
    totalParticipants,
    approvedTeams,
    approvedParticipants,
    pendingTeams,
    underVerificationTeams,
    waitlistedTeams,
    rejectedTeams,
    paymentVerifiedTeams,
    paymentFlaggedTeams,
    paymentUnverifiedOrPendingTeams,
    incompleteTeams,
    flaggedTeams,
    soloTeams,
    multiMemberTeams,
    domainCounts,
  };
}

/**
 * Neutralizes spreadsheet formula injection (=, +, -, @, tab, CR, leading whitespace/control chars)
 * and quotes CSV cells.
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const firstCode = str.charCodeAt(0);
  const trimmed = str.trimStart();
  const isFormulaRisk =
    (Number.isFinite(firstCode) && firstCode < 32) || /^[=+\-@]/.test(trimmed);
  const formulaSafe = isFormulaRisk ? `'${str}` : str;
  return `"${formulaSafe.replace(/"/g, '""')}"`;
}

export function serializeCsv(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map((h) => sanitizeCsvCell(h)).join(',');
  const bodyLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(cell)).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export type RegistrationExportKind =
  | 'master'
  | 'participants'
  | 'domain_wise'
  | 'flagged_incomplete'
  | 'summary_stats';

export function buildRegistrationCsvExport(
  kind: RegistrationExportKind,
  records: RegistrationRecord[],
): { filename: string; csv: string } {
  if (kind === 'master') {
    const headers = [
      'registrationRef',
      'teamId',
      'teamName',
      'domain',
      'teamSize',
      'status',
      'paymentVerificationStatus',
      'totalFeeInr',
      'expectedFeeInr',
      'paymentUtr',
      'paymentScreenshotUrl',
      'leaderName',
      'leaderEmail',
      'leaderPhone',
      'emergencyContact',
      'college',
      'branch',
      'yearOfStudy',
      'isIncomplete',
      'reviewFlags',
      'registrationSource',
      'importedAt',
    ];
    const rows = records.map((r) => [
      r.registrationRef,
      r.teamId,
      r.teamName,
      r.trackSlug,
      r.members?.length ?? 0,
      r.status,
      r.paymentVerificationStatus ?? 'unverified',
      r.totalFeeInr ?? '',
      r.expectedFeeInr ?? (r.members?.length ?? 0) * REGISTRATION_FEE_PER_PARTICIPANT_INR,
      r.paymentUtr ?? '',
      r.paymentScreenshotUrl ?? '',
      r.leaderName ?? '',
      r.leaderEmail,
      r.leaderPhone ?? '',
      r.emergencyContact ?? '',
      r.college ?? r.institution,
      r.branch ?? '',
      r.yearOfStudy ?? '',
      r.isIncomplete ? 'yes' : 'no',
      (r.reviewFlags ?? []).join('; '),
      r.registrationSource ?? 'csv_import',
      r.importedAt ?? r.createdAt,
    ]);
    return {
      filename: 'unhackable-master-registrations.csv',
      csv: serializeCsv(headers, rows),
    };
  }

  if (kind === 'participants') {
    const headers = [
      'teamId',
      'registrationRef',
      'teamName',
      'domain',
      'registrationStatus',
      'memberName',
      'memberEmail',
      'role',
      'phone',
      'college',
      'branch',
      'yearOfStudy',
    ];
    const rows: unknown[][] = [];
    for (const r of records) {
      for (const m of r.members ?? []) {
        rows.push([
          r.teamId,
          r.registrationRef,
          r.teamName,
          r.trackSlug,
          r.status,
          m.fullName,
          m.email,
          m.isLeader ? 'Leader' : 'Member',
          m.phone ?? (m.isLeader ? r.leaderPhone ?? '' : ''),
          m.college ?? r.college ?? r.institution,
          m.branch ?? (m.isLeader ? r.branch ?? '' : ''),
          m.yearOfStudy ?? (m.isLeader ? r.yearOfStudy ?? '' : ''),
        ]);
      }
    }
    return {
      filename: 'unhackable-participants.csv',
      csv: serializeCsv(headers, rows),
    };
  }

  if (kind === 'domain_wise') {
    const stats = computeRegistrationStats(records);
    const headers = [
      'domain',
      'totalTeams',
      'totalParticipants',
      'approvedTeams',
      'approvedParticipants',
    ];
    const rows = (Object.keys(stats.domainCounts) as TrackSlug[]).map((slug) => [
      slug,
      stats.domainCounts[slug].teams,
      stats.domainCounts[slug].participants,
      stats.domainCounts[slug].approvedTeams,
      stats.domainCounts[slug].approvedParticipants,
    ]);
    return {
      filename: 'unhackable-domain-counts.csv',
      csv: serializeCsv(headers, rows),
    };
  }

  if (kind === 'flagged_incomplete') {
    const flagged = records.filter(
      (r) => r.isIncomplete || (r.reviewFlags?.length ?? 0) > 0,
    );
    const headers = [
      'registrationRef',
      'teamId',
      'teamName',
      'domain',
      'status',
      'paymentVerificationStatus',
      'isIncomplete',
      'reviewFlags',
      'duplicateOfTeamId',
      'leaderEmail',
    ];
    const rows = flagged.map((r) => [
      r.registrationRef,
      r.teamId,
      r.teamName,
      r.trackSlug,
      r.status,
      r.paymentVerificationStatus ?? 'unverified',
      r.isIncomplete ? 'yes' : 'no',
      (r.reviewFlags ?? []).join('; '),
      r.duplicateOfTeamId ?? '',
      r.leaderEmail,
    ]);
    return {
      filename: 'unhackable-flagged-incomplete.csv',
      csv: serializeCsv(headers, rows),
    };
  }

  const stats = computeRegistrationStats(records);
  const headers = ['metric', 'value'];
  const rows: unknown[][] = [
    ['Total Imported Teams', stats.totalTeams],
    ['Total Imported Participants', stats.totalParticipants],
    ['Approved Teams (Confirmed)', stats.approvedTeams],
    ['Approved Participants', stats.approvedParticipants],
    ['Pending Review Teams (Received)', stats.pendingTeams],
    ['Under Verification Teams', stats.underVerificationTeams],
    ['Waitlisted Teams', stats.waitlistedTeams],
    ['Rejected Teams', stats.rejectedTeams],
    ['Payment Verified Teams', stats.paymentVerifiedTeams],
    ['Payment Flagged Teams', stats.paymentFlaggedTeams],
    ['Incomplete Registrations', stats.incompleteTeams],
    ['Flagged Registrations', stats.flaggedTeams],
    ['Solo Teams (1 member)', stats.soloTeams],
    ['Multi-member Teams (2-4 members)', stats.multiMemberTeams],
    ['Cybersecurity Teams', stats.domainCounts.cybersecurity.teams],
    ['Cybersecurity Participants', stats.domainCounts.cybersecurity.participants],
    ['Networking Teams', stats.domainCounts.networking.teams],
    ['Networking Participants', stats.domainCounts.networking.participants],
    ['Artificial Intelligence Teams', stats.domainCounts['artificial-intelligence'].teams],
    [
      'Artificial Intelligence Participants',
      stats.domainCounts['artificial-intelligence'].participants,
    ],
  ];
  return {
    filename: 'unhackable-registration-summary-stats.csv',
    csv: serializeCsv(headers, rows),
  };
}

export interface RegistrationBackupPayload {
  schemaVersion: '2.9b';
  exportedAt: string;
  exportedBy: string;
  recordCount: number;
  limitations: string[];
  records: RegistrationRecord[];
}

export function createRegistrationBackupPayload(
  records: RegistrationRecord[],
  actorEmail: string,
): RegistrationBackupPayload {
  return {
    schemaVersion: '2.9b',
    exportedAt: new Date().toISOString(),
    exportedBy: actorEmail,
    recordCount: records.length,
    limitations: [
      'Contains registration records only; Firebase Auth passwords, private keys, and live Google Form credentials are excluded.',
      'Recovery merges missing records by registrationRef/teamId without overwriting or deleting existing records.',
    ],
    records,
  };
}

export interface BackupValidationResult {
  valid: boolean;
  error?: string;
  exportedAt?: string;
  exportedBy?: string;
  totalInBackup: number;
  newRecordsToRestore: RegistrationRecord[];
  alreadyPresentCount: number;
  invalidEntries: number;
}

export function validateRegistrationBackupPayload(
  rawJson: string,
  existingRecords: RegistrationRecord[],
): BackupValidationResult {
  try {
    const parsed = JSON.parse(rawJson) as Partial<RegistrationBackupPayload>;
    if (!parsed || parsed.schemaVersion !== '2.9b' || !Array.isArray(parsed.records)) {
      return {
        valid: false,
        error: 'Invalid backup schema: expected schemaVersion "2.9b" and records array.',
        totalInBackup: 0,
        newRecordsToRestore: [],
        alreadyPresentCount: 0,
        invalidEntries: 0,
      };
    }

    const existingRefs = new Set(
      existingRecords.map((r) => r.registrationRef.trim().toUpperCase()),
    );
    const existingTeams = new Set(existingRecords.map((r) => r.teamId.trim().toUpperCase()));

    const newRecordsToRestore: RegistrationRecord[] = [];
    let alreadyPresentCount = 0;
    let invalidEntries = 0;

    for (const item of parsed.records) {
      if (
        !item ||
        typeof item.registrationRef !== 'string' ||
        typeof item.teamId !== 'string' ||
        typeof item.teamName !== 'string' ||
        typeof item.leaderEmail !== 'string' ||
        !isValidEmail(item.leaderEmail)
      ) {
        invalidEntries += 1;
        continue;
      }
      if (
        existingRefs.has(item.registrationRef.trim().toUpperCase()) ||
        existingTeams.has(item.teamId.trim().toUpperCase())
      ) {
        alreadyPresentCount += 1;
      } else {
        newRecordsToRestore.push(item);
      }
    }

    return {
      valid: true,
      exportedAt: parsed.exportedAt,
      exportedBy: parsed.exportedBy,
      totalInBackup: parsed.records.length,
      newRecordsToRestore,
      alreadyPresentCount,
      invalidEntries,
    };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Unable to parse backup JSON.',
      totalInBackup: 0,
      newRecordsToRestore: [],
      alreadyPresentCount: 0,
      invalidEntries: 0,
    };
  }
}

/**
 * Minimal event-day offline attendance roster containing NO payment or contact PII.
 */
export function buildOfflineAttendanceRosterCsv(teams: TeamRecord[]): {
  filename: string;
  csv: string;
} {
  const headers = [
    'teamId',
    'teamName',
    'domain',
    'registrationStatus',
    'venueRoom',
    'checkedIn',
    'checkedInAt',
  ];
  const rows = teams.map((t) => [
    t.teamId,
    t.teamName,
    t.trackSlug,
    t.registrationStatus,
    t.venueRoom ?? '',
    t.checkedIn ? 'yes' : 'no',
    t.checkedInAt ?? '',
  ]);
  return {
    filename: 'unhackable-offline-attendance-roster.csv',
    csv: serializeCsv(headers, rows),
  };
}

export interface OfflineReconciliationPlan {
  toCheckIn: Array<{ teamId: string; teamName: string; checkedInAt: string }>;
  alreadyCheckedInSkipped: string[];
  unknownTeamIds: string[];
}

export function planOfflineCheckInReconciliation(
  csvRows: Record<string, string>[],
  teams: TeamRecord[],
): OfflineReconciliationPlan {
  const teamMap = new Map(teams.map((t) => [t.teamId.trim().toUpperCase(), t]));
  const seenInBatch = new Set<string>();
  const toCheckIn: OfflineReconciliationPlan['toCheckIn'] = [];
  const alreadyCheckedInSkipped: string[] = [];
  const unknownTeamIds: string[] = [];

  for (const row of csvRows) {
    const rawId = (row.teamId ?? row.teamid ?? '').trim().toUpperCase();
    if (!rawId || seenInBatch.has(rawId)) continue;
    seenInBatch.add(rawId);

    const statusFlag = (row.checkedIn ?? row.checkedin ?? 'yes').trim().toLowerCase();
    if (statusFlag === 'no' || statusFlag === 'false' || statusFlag === '0') continue;

    const team = teamMap.get(rawId);
    if (!team) {
      unknownTeamIds.push(rawId);
      continue;
    }
    if (team.checkedIn) {
      alreadyCheckedInSkipped.push(team.teamId);
      continue;
    }

    const checkedInAt = (row.checkedInAt ?? row.checkedinat ?? '').trim() || new Date().toISOString();
    toCheckIn.push({ teamId: team.teamId, teamName: team.teamName, checkedInAt });
  }

  return { toCheckIn, alreadyCheckedInSkipped, unknownTeamIds };
}
