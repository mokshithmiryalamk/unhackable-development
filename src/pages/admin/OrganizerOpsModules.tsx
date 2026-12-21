import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Download,
  Eye,
  LifeBuoy,
  Lock,
  Plus,
  Printer,
  QrCode,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { adminService } from '@/services/adminService';
import { getFirebaseFunctions } from '@/services/firebaseClient';
import type {
  CheckInRosterItem,
  OrganizerRecord,
  OrganizerRole,
  OrganizerTask,
  OrganizerTaskStatus,
  PaymentVerificationStatus,
  ProfileCorrectionRequest,
  RegistrationRecord,
  RegistrationStatusType,
  SupportInternalNote,
  SupportTicket,
  SyncRunRecord,
  SyncRunSummary,
  TeamRecord,
  TrackSlug,
} from '@/types/portal';
import {
  parseSyntheticSyncCsv,
  previewSyncLocally,
  SYNTHETIC_SYNC_BATCHES,
} from '@/utils/registrationSync';
import {
  buildOfflineAttendanceRosterCsv,
  buildRegistrationCsvExport,
  computeRegistrationStats,
  createRegistrationBackupPayload,
  DEFAULT_COLUMN_MAPPING,
  inferColumnMapping,
  parseCsvText,
  parseSpreadsheetFile,
  planOfflineCheckInReconciliation,
  REGISTRATION_FEE_PER_PARTICIPANT_INR,
  serializeCsv,
  validateImportRows,
  validateRegistrationBackupPayload,
  type BackupValidationResult,
  type ColumnMapping,
  type OfflineReconciliationPlan,
  type ParsedImportPreview,
  type RegistrationExportKind,
} from '@/utils/registrationImport';

interface Actor {
  uid: string;
  email: string;
}

function downloadRawCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  downloadRawCsv(filename, serializeCsv(headers, rows));
}

const DOMAIN_LABELS: Record<TrackSlug, string> = {
  cybersecurity: 'Cybersecurity',
  networking: 'Networking',
  'artificial-intelligence': 'Artificial Intelligence',
};

const FLAG_LABELS: Record<string, string> = {
  repeated_utr: 'Repeated UTR (review)',
  duplicate_email: 'Repeated participant email',
  fee_mismatch: 'Fee / team-size mismatch',
  size_mismatch: 'Declared vs member count mismatch',
  missing_utr: 'Missing UTR',
  missing_screenshot: 'Missing payment screenshot',
  missing_phone: 'Missing leader phone',
  declaration_missing: 'Declaration not confirmed',
};

function isSafeHttpUrl(raw: string | undefined): boolean {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function RegistrationImportTab({
  registrations,
  syncRuns = [],
  actor,
  organizerRole = 'organizer',
  onRefresh,
  notify,
}: {
  registrations: RegistrationRecord[];
  syncRuns?: SyncRunRecord[];
  actor: Actor;
  organizerRole?: OrganizerRole;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [preview, setPreview] = useState<ParsedImportPreview | null>(null);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [detectedHeaders, setDetectedHeaders] = useState<string[]>([]);
  const [columnMapping, setColumnMapping] = useState<ColumnMapping>(DEFAULT_COLUMN_MAPPING);
  const [showMapping, setShowMapping] = useState(false);
  const [fileName, setFileName] = useState('');
  const [committing, setCommitting] = useState(false);

  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [reviewFilter, setReviewFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [reportFinalized, setReportFinalized] = useState(false);
  const [backupValidation, setBackupValidation] = useState<BackupValidationResult | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const [selectedSyncBatchId, setSelectedSyncBatchId] = useState<'initial' | 'incremental'>('initial');
  const [syncPreview, setSyncPreview] = useState<SyncRunSummary | null>(null);
  const [syncRunning, setSyncRunning] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const isProductionMode = import.meta.env.VITE_DATA_SOURCE_MODE === 'firebase';
  const selectedSyncBatch =
    SYNTHETIC_SYNC_BATCHES.find((b) => b.id === selectedSyncBatchId) ?? SYNTHETIC_SYNC_BATCHES[0];
  const lastSuccessfulSync = syncRuns.find((r) => r.mode === 'sync' && r.status === 'completed');

  const handleSyncAction = async (dryRun: boolean) => {
    setSyncError(null);
    if (isProductionMode) {
      setSyncError('Synthetic sync batches are disabled in production Firebase mode.');
      return;
    }
    const rows = parseSyntheticSyncCsv(selectedSyncBatch.csv);
    if (dryRun) {
      setSyncPreview(previewSyncLocally(rows, registrations));
    }
    setSyncRunning(true);
    try {
      const functions = await getFirebaseFunctions();
      if (!functions) {
        if (!dryRun) {
          setSyncError('Firebase Functions backend is inactive in standalone review mode.');
        }
        return;
      }
      const { httpsCallable } = await import('firebase/functions');
      const fn = httpsCallable<
        { sourceLabel: string; rows: Record<string, string>[]; dryRun: boolean },
        { runId: string; status: string; summary: SyncRunSummary; errors: string[] }
      >(functions, 'syncRegistrationsFromSource');
      const res = await fn({
        sourceLabel: `synthetic_${selectedSyncBatch.id}`,
        rows,
        dryRun,
      });
      setSyncPreview(res.data.summary);
      await onRefresh();
      notify(
        dryRun
          ? `Sync preview complete: ${res.data.summary.newCount} new, ${res.data.summary.unchangedCount} unchanged, ${res.data.summary.conflictCount} conflict.`
          : `Synchronized ${res.data.summary.newCount} new, ${res.data.summary.updatedCount} updated, ${res.data.summary.conflictCount} conflicting record(s).`,
      );
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Synchronization failed.');
    } finally {
      setSyncRunning(false);
    }
  };

  const canExportSensitive = organizerRole === 'super_admin' || organizerRole === 'organizer';
  const stats = computeRegistrationStats(registrations);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const { headers, rows } = await parseSpreadsheetFile(file);
    const inferred = inferColumnMapping(headers);
    setDetectedHeaders(headers);
    setRawRows(rows);
    setColumnMapping(inferred);
    setPreview(validateImportRows(rows, inferred, registrations));
  };

  const revalidateMapping = (nextMapping: ColumnMapping) => {
    setColumnMapping(nextMapping);
    if (rawRows.length > 0) {
      setPreview(validateImportRows(rawRows, nextMapping, registrations));
    }
  };

  const handleCommit = async () => {
    if (!preview || preview.validRecords.length === 0) return;
    setCommitting(true);
    try {
      const now = new Date().toISOString();
      const batchId = await adminService.createItem(
        'import_batches',
        {
          fileName,
          importedByUid: actor.uid,
          importedByEmail: actor.email,
          totalRows: preview.totalRows,
          validCount: preview.validRecords.length,
          flaggedCount: preview.summary.flaggedForReview,
          duplicateCount: preview.summary.duplicateSkipped,
          invalidCount: preview.invalidRows.length,
          status: 'committed',
          createdAt: now,
        },
        actor,
        `Imported batch ${fileName} (${preview.validRecords.length} valid, ${preview.summary.duplicateSkipped} duplicate skipped)`,
      );

      for (const rec of preview.validRecords) {
        await adminService.createItem(
          'registrations',
          {
            ...rec,
            importBatchId: batchId,
            importedAt: rec.importedAt ?? now,
            createdAt: now,
            updatedAt: now,
          },
          actor,
          `Imported registration ${rec.registrationRef} (${rec.teamId})`,
        );
      }
      setPreview(null);
      setRawRows([]);
      setDetectedHeaders([]);
      await onRefresh();
      notify(
        `Imported ${preview.validRecords.length} registration(s) (${preview.summary.duplicateSkipped} duplicate skipped).`,
      );
    } finally {
      setCommitting(false);
    }
  };

  const updateRegStatus = async (
    reg: RegistrationRecord,
    status: RegistrationStatusType,
    note?: string,
  ) => {
    const payload: Record<string, unknown> = {
      status,
      updatedAt: new Date().toISOString(),
    };
    if (note?.trim()) {
      payload.statusNote = note.trim();
    }
    await adminService.updateItem(
      'registrations',
      reg.id,
      payload,
      actor,
      `Set registration ${reg.registrationRef} status to ${status}${note?.trim() ? ` (${note.trim()})` : ''}`,
    );
    await onRefresh();
    notify(`Updated ${reg.registrationRef} to ${status}.`);
  };

  const updatePaymentStatus = async (
    reg: RegistrationRecord,
    paymentVerificationStatus: PaymentVerificationStatus,
  ) => {
    await adminService.updateItem(
      'registrations',
      reg.id,
      {
        paymentVerificationStatus,
        updatedAt: new Date().toISOString(),
      },
      actor,
      `Set registration ${reg.registrationRef} payment verification to ${paymentVerificationStatus}`,
    );
    await onRefresh();
    notify(`Payment status for ${reg.registrationRef} set to ${paymentVerificationStatus}.`);
  };

  const resolveReviewFlags = async (reg: RegistrationRecord) => {
    const note = resolutionNote.trim() || 'Reviewed and cleared by organizer';
    await adminService.updateItem(
      'registrations',
      reg.id,
      {
        reviewFlags: [],
        isIncomplete: false,
        reviewResolutionNote: note,
        updatedAt: new Date().toISOString(),
      },
      actor,
      `Resolved review flags for ${reg.registrationRef}: ${note}`,
    );
    setResolutionNote('');
    await onRefresh();
    notify(`Cleared review flags for ${reg.registrationRef}.`);
  };

  const handleExport = (kind: RegistrationExportKind) => {
    const sensitiveKinds: RegistrationExportKind[] = ['master', 'participants', 'flagged_incomplete'];
    if (sensitiveKinds.includes(kind) && !canExportSensitive) {
      notify('Restricted: Only organizers or super_admins can export sensitive contact/payment records.');
      return;
    }
    const { filename, csv } = buildRegistrationCsvExport(kind, filteredRegistrations);
    downloadRawCsv(filename, csv);
    notify(`Exported ${filename} (${filteredRegistrations.length} team record(s) in scope).`);
  };

  const filteredRegistrations = registrations.filter((r) => {
    if (domainFilter !== 'all' && r.trackSlug !== domainFilter) return false;
    if (statusFilter !== 'all' && r.status !== statusFilter) return false;
    if (paymentFilter !== 'all') {
      const pStatus = r.paymentVerificationStatus ?? 'unverified';
      if (pStatus !== paymentFilter) return false;
    }
    if (reviewFilter === 'flagged' && (r.reviewFlags?.length ?? 0) === 0) return false;
    if (reviewFilter === 'incomplete' && !r.isIncomplete) return false;
    if (reviewFilter === 'clean' && (r.isIncomplete || (r.reviewFlags?.length ?? 0) > 0)) {
      return false;
    }
    return true;
  });

  const inspectedReg = registrations.find((r) => r.id === inspectedId) ?? null;

  const regColumns: DataTableColumn<RegistrationRecord>[] = [
    {
      key: 'ref',
      header: 'Ref / Team',
      sortValue: (r) => r.registrationRef,
      render: (reg) => (
        <div>
          <span className="font-mono text-[11px] text-[#00C8F5]">{reg.registrationRef}</span>
          <p className="font-semibold text-white">{reg.teamName}</p>
          <p className="text-[11px] text-slate-400">
            {reg.teamId} • {DOMAIN_LABELS[reg.trackSlug] ?? reg.trackSlug}
          </p>
        </div>
      ),
    },
    {
      key: 'members',
      header: 'Team / Leader',
      sortValue: (r) => r.members?.length ?? 0,
      render: (reg) => (
        <div className="text-xs">
          <p className="text-slate-200">
            {reg.members?.length ?? 0} {(reg.members?.length ?? 0) === 1 ? 'Solo' : 'Members'} •{' '}
            {reg.leaderName ?? 'Leader'}
          </p>
          <p className="text-[11px] text-slate-400">{reg.leaderEmail}</p>
          {reg.college && <p className="text-[11px] text-slate-500">{reg.college}</p>}
        </div>
      ),
    },
    {
      key: 'payment',
      header: 'Payment / Flags',
      sortValue: (r) => r.paymentVerificationStatus ?? 'unverified',
      render: (reg) => (
        <div className="space-y-1 text-[11px]">
          <span
            className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
              reg.paymentVerificationStatus === 'verified'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : reg.paymentVerificationStatus === 'flagged'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-slate-700 bg-slate-950 text-slate-300'
            }`}
          >
            Pay: {reg.paymentVerificationStatus ?? 'unverified'}
          </span>
          {(reg.reviewFlags?.length ?? 0) > 0 && (
            <p className="font-mono text-[10px] text-amber-300">
              {reg.reviewFlags!.length} flag(s){reg.isIncomplete ? ' • incomplete' : ''}
            </p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Registration',
      sortValue: (r) => r.status,
      render: (reg) => (
        <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-[#00C8F5] uppercase">
          {reg.status.replace(/_/g, ' ')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (reg) => (
        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setInspectedId((prev) => (prev === reg.id ? null : reg.id))}
            className="inline-flex items-center gap-1 rounded border border-[#0878F9]/50 bg-[#0878F9]/15 px-2 py-1 text-[10px] text-[#DCEEFF] hover:border-[#00C8F5]"
          >
            <Eye className="h-3 w-3" aria-hidden="true" />
            <span>{inspectedId === reg.id ? 'Hide' : 'Inspect'}</span>
          </button>
          {(
            ['confirmed', 'under_verification', 'waitlisted', 'rejected'] as RegistrationStatusType[]
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => void updateRegStatus(reg, st)}
              className={`rounded border px-2 py-1 text-[10px] uppercase ${
                reg.status === st
                  ? 'border-[#00C8F5] bg-[#0878F9]/25 text-white'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Registration Statistics */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Master Registration Overview
            </h2>
            <p className="text-xs text-slate-400">
              Independent counts separating imported, approved, and payment-verified records (₹
              {REGISTRATION_FEE_PER_PARTICIPANT_INR}/participant, solo or 2–4 members).
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono">
            <span className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
              Solo: {stats.soloTeams}
            </span>
            <span className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-slate-300">
              Multi (2–4): {stats.multiMemberTeams}
            </span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
            <p className="text-[11px] uppercase text-slate-400">Imported Total</p>
            <p className="mt-1 text-xl font-bold text-white">{stats.totalTeams} teams</p>
            <p className="text-xs text-slate-400">{stats.totalParticipants} participants</p>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
            <p className="text-[11px] uppercase text-emerald-300">Approved (Confirmed)</p>
            <p className="mt-1 text-xl font-bold text-white">{stats.approvedTeams} teams</p>
            <p className="text-xs text-emerald-300/80">{stats.approvedParticipants} participants</p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
            <p className="text-[11px] uppercase text-slate-400">Pending Review</p>
            <p className="mt-1 text-xl font-bold text-white">
              {stats.pendingTeams + stats.underVerificationTeams} teams
            </p>
            <p className="text-xs text-slate-400">
              {stats.pendingTeams} received • {stats.underVerificationTeams} verifying
            </p>
          </div>
          <div className="rounded-lg border border-[#0878F9]/30 bg-[#0878F9]/5 p-3">
            <p className="text-[11px] uppercase text-[#00C8F5]">Payment Verified</p>
            <p className="mt-1 text-xl font-bold text-white">{stats.paymentVerifiedTeams} teams</p>
            <p className="text-xs text-slate-400">{stats.paymentFlaggedTeams} payment flagged</p>
          </div>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">
            <p className="text-[11px] uppercase text-amber-300">Flagged / Incomplete</p>
            <p className="mt-1 text-xl font-bold text-white">{stats.flaggedTeams} flagged</p>
            <p className="text-xs text-amber-300/80">{stats.incompleteTeams} incomplete</p>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {(['cybersecurity', 'networking', 'artificial-intelligence'] as TrackSlug[]).map((slug) => {
            const d = stats.domainCounts[slug];
            return (
              <div
                key={slug}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-200">{DOMAIN_LABELS[slug]}</span>
                <span className="font-mono text-slate-300">
                  {d.teams} teams ({d.participants} pax) •{' '}
                  <span className="text-emerald-300">{d.approvedTeams} approved</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Registration Synchronization Foundation */}
      {canExportSensitive && (
        <div className="rounded-xl border border-[#0878F9]/30 bg-slate-900/60 p-5 print:hidden">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300 uppercase">
                  Synthetic Source (Not Connected to Live Google Sheets)
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  Last sync:{' '}
                  {lastSuccessfulSync?.completedAt
                    ? `${lastSuccessfulSync.completedAt.slice(0, 19).replace('T', ' ')} UTC`
                    : 'None recorded'}
                </span>
              </div>
              <h2 className="mt-1.5 font-semibold text-white">
                Registration Synchronization Foundation
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Uses stable source identifiers &amp; response fingerprints to sync incrementally
                without duplicates while preserving organizer approval and payment verification.
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            <select
              aria-label="Select synthetic sync fixture"
              value={selectedSyncBatchId}
              onChange={(e) => {
                setSelectedSyncBatchId(e.target.value as 'initial' | 'incremental');
                setSyncPreview(null);
              }}
              className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
            >
              {SYNTHETIC_SYNC_BATCHES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={syncRunning}
              onClick={() => void handleSyncAction(true)}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:border-[#00C8F5] disabled:opacity-50"
            >
              Preview Sync
            </button>
            <button
              type="button"
              disabled={syncRunning}
              onClick={() => void handleSyncAction(false)}
              className="rounded-lg bg-[#0878F9] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {syncRunning ? 'Syncing...' : 'Run Authorized Sync'}
            </button>
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400">{selectedSyncBatch.description}</p>

          {syncError && (
            <p className="mt-3 rounded border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {syncError}
            </p>
          )}

          {syncPreview && (
            <div className="mt-3 flex flex-wrap gap-3 rounded-lg border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200">
              <span>
                New: <strong className="text-emerald-300">{syncPreview.newCount}</strong>
              </span>
              <span>
                Unchanged: <strong>{syncPreview.unchangedCount}</strong>
              </span>
              <span>
                Updated: <strong className="text-sky-300">{syncPreview.updatedCount}</strong>
              </span>
              <span>
                Conflicting: <strong className="text-amber-300">{syncPreview.conflictCount}</strong>
              </span>
              <span>
                Incomplete: <strong className="text-amber-200">{syncPreview.incompleteCount}</strong>
              </span>
              <span>
                Rejected: <strong className="text-red-300">{syncPreview.rejectedCount}</strong>
              </span>
            </div>
          )}

          {syncRuns.length > 0 && (
            <div className="mt-3 space-y-1 border-t border-slate-800 pt-3 text-[11px] text-slate-400">
              <p className="font-mono text-[10px] text-slate-300 uppercase">Recent Sync Runs</p>
              {syncRuns.slice(0, 3).map((run) => (
                <div key={run.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <span className="font-mono text-[#00C8F5]">{run.mode ?? 'sync'}</span> •{' '}
                    {run.sourceLabel} ({run.status})
                  </span>
                  <span className="font-mono">
                    +{run.summary?.newCount ?? 0} new / {run.summary?.unchangedCount ?? 0} same /{' '}
                    {run.summary?.conflictCount ?? 0} conflict •{' '}
                    {(run.completedAt ?? '').slice(0, 19).replace('T', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Import Section */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <Upload className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
              <span>Import Registrations (Google Form CSV / XLSX)</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Auto-maps Google Form headers (teamName, teamSize, track/domain, leaderName/email/phone,
              college, branch, year, member2–4 or memberEmails, totalFeeInr, paymentUtr,
              paymentScreenshotUrl, declaration) with idempotent duplicate skipping.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              downloadCsv(
                'unhackable-google-form-template.csv',
                [
                  'Timestamp',
                  'Team Name',
                  'Team Size',
                  'Domain',
                  'Leader Name',
                  'Leader Email',
                  'Leader Phone',
                  'College / University',
                  'Branch',
                  'Year',
                  'Member 2 Name',
                  'Member 2 Email',
                  'Member 3 Name',
                  'Member 3 Email',
                  'Member 4 Name',
                  'Member 4 Email',
                  'Total Registration Fee',
                  'UPI Transaction ID / UTR',
                  'Payment Screenshot',
                  'Declaration',
                ],
                [
                  [
                    '2027-01-10T10:00:00Z',
                    'Sample Packet Sentinels',
                    '2',
                    'Cybersecurity',
                    'Aarav Sample',
                    'aarav.sample@example.test',
                    '9876543210',
                    'KLH University',
                    'CSE',
                    '3rd Year',
                    'Diya Sample',
                    'diya.sample@example.test',
                    '',
                    '',
                    '',
                    '',
                    '900',
                    'UTR2027SAMPLE01',
                    'https://drive.google.com/file/d/sample',
                    'Yes',
                  ],
                ],
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Synthetic Template</span>
          </button>
        </div>

        <input
          type="file"
          aria-label="Upload registration CSV or XLSX file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => void handleFile(e)}
          className="mt-4 block text-xs text-slate-300"
        />

        {detectedHeaders.length > 0 && (
          <div className="mt-3">
            <button
              type="button"
              onClick={() => setShowMapping((v) => !v)}
              className="text-xs font-medium text-[#00C8F5] hover:underline"
            >
              {showMapping ? 'Hide Column Mapping' : `Adjust Column Mapping (${detectedHeaders.length} columns detected)`}
            </button>

            {showMapping && (
              <div className="mt-3 grid gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs sm:grid-cols-3">
                {(
                  [
                    ['teamName', 'Team Name'],
                    ['track', 'Domain / Track'],
                    ['leaderEmail', 'Leader Email'],
                    ['leaderName', 'Leader Name'],
                    ['leaderPhone', 'Leader Phone'],
                    ['institution', 'College / Institution'],
                    ['teamSize', 'Team Size'],
                    ['totalFeeInr', 'Total Fee'],
                    ['paymentUtr', 'UPI UTR'],
                    ['paymentScreenshotUrl', 'Screenshot Link'],
                    ['memberEmails', 'Member Emails (list)'],
                    ['declarationAccepted', 'Declaration'],
                  ] as Array<[keyof ColumnMapping, string]>
                ).map(([fieldKey, label]) => (
                  <label key={fieldKey} className="block">
                    <span className="text-[11px] text-slate-400">{label}</span>
                    <select
                      value={columnMapping[fieldKey] ?? ''}
                      onChange={(e) =>
                        revalidateMapping({ ...columnMapping, [fieldKey]: e.target.value })
                      }
                      className="mt-1 w-full rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white"
                    >
                      <option value="">-- Not mapped --</option>
                      {detectedHeaders.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {preview && (
          <div className="mt-4 space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs">
            <div className="flex flex-wrap gap-3 text-slate-200">
              <span>
                Total Rows: <strong>{preview.totalRows}</strong>
              </span>
              <span className="text-emerald-300">
                Clean Accepted: <strong>{preview.summary.acceptedClean}</strong>
              </span>
              <span className="text-amber-300">
                Flagged for Review: <strong>{preview.summary.flaggedForReview}</strong>
              </span>
              <span className="text-amber-200">
                Incomplete: <strong>{preview.summary.incompleteCount}</strong>
              </span>
              <span className="text-sky-300">
                Duplicates Skipped: <strong>{preview.summary.duplicateSkipped}</strong>
              </span>
              <span className="text-red-300">
                Rejected (Invalid): <strong>{preview.summary.rejectedInvalid}</strong>
              </span>
            </div>

            {preview.flaggedRecords.length > 0 && (
              <div className="rounded border border-amber-500/30 bg-amber-500/5 p-2.5 text-amber-200">
                <p className="font-semibold">Flagged rows (imported for organizer review):</p>
                <ul className="mt-1 max-h-28 overflow-y-auto space-y-0.5">
                  {preview.flaggedRecords.map((rec) => (
                    <li key={rec.registrationRef}>
                      {rec.teamName} ({rec.registrationRef}):{' '}
                      {(rec.reviewFlags ?? []).map((f) => FLAG_LABELS[f] ?? f).join(', ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {preview.duplicateRows.length > 0 && (
              <div className="rounded border border-sky-500/30 bg-sky-500/5 p-2.5 text-sky-200">
                <p className="font-semibold">Idempotent duplicate rows (skipped):</p>
                <ul className="mt-1 max-h-24 overflow-y-auto space-y-0.5">
                  {preview.duplicateRows.map((dup) => (
                    <li key={dup.rowNumber}>
                      Row {dup.rowNumber}: {dup.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {preview.invalidRows.length > 0 && (
              <div className="rounded border border-red-500/30 bg-red-500/5 p-2.5 text-red-300">
                <p className="font-semibold">Rejected invalid rows:</p>
                <ul className="mt-1 max-h-24 overflow-y-auto space-y-0.5">
                  {preview.invalidRows.map((inv) => (
                    <li key={inv.rowNumber}>
                      Row {inv.rowNumber}: {inv.errors.join(', ')}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="button"
              disabled={committing || preview.validRecords.length === 0}
              onClick={() => void handleCommit()}
              className="rounded bg-[#0878F9] px-4 py-2 font-semibold text-white disabled:opacity-50"
            >
              {committing ? 'Importing...' : `Commit ${preview.validRecords.length} Records`}
            </button>
          </div>
        )}
      </div>

      {/* Inspected Registration Drawer */}
      {inspectedReg && (
        <div className="rounded-xl border border-[#0878F9]/50 bg-slate-900/80 p-5 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[11px] text-[#00C8F5]">
                {inspectedReg.registrationRef} • {inspectedReg.teamId}
              </span>
              <h3 className="mt-0.5 text-base font-bold text-white">{inspectedReg.teamName}</h3>
              <p className="text-slate-400">
                {DOMAIN_LABELS[inspectedReg.trackSlug]} • {inspectedReg.college ?? inspectedReg.institution}
                {inspectedReg.branch ? ` • ${inspectedReg.branch}` : ''}
                {inspectedReg.yearOfStudy ? ` (${inspectedReg.yearOfStudy})` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInspectedId(null)}
              className="rounded border border-slate-700 p-1 text-slate-300 hover:text-white"
              aria-label="Close registration details"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="font-semibold text-slate-200">
                Team Members ({inspectedReg.members?.length ?? 0})
              </p>
              <ul className="space-y-1.5">
                {(inspectedReg.members ?? []).map((m) => (
                  <li key={m.email} className="flex items-center justify-between text-slate-300">
                    <span>
                      {m.fullName} ({m.email})
                    </span>
                    <span className="rounded border border-slate-700 px-1.5 py-0.5 font-mono text-[10px]">
                      {m.isLeader ? 'Leader' : 'Member'}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="pt-1 text-slate-400">
                Leader Phone: <strong className="text-slate-200">{inspectedReg.leaderPhone || 'Not provided'}</strong>
              </p>
              <p className="text-slate-400">
                Emergency Contact:{' '}
                <strong className="text-slate-200">{inspectedReg.emergencyContact || 'Pending / Not provided'}</strong>
              </p>
              <p className="text-slate-400">
                Source: <span className="font-mono">{inspectedReg.registrationSource ?? 'csv_import'}</span>
                {inspectedReg.importedAt ? ` • Imported ${inspectedReg.importedAt.slice(0, 10)}` : ''}
              </p>
            </div>

            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="font-semibold text-slate-200">Payment & Verification</p>
              <p className="text-slate-300">
                Fee Reported:{' '}
                <strong>
                  {inspectedReg.totalFeeInr !== undefined ? `₹${inspectedReg.totalFeeInr}` : 'Not provided'}
                </strong>{' '}
                (Expected: ₹
                {inspectedReg.expectedFeeInr ??
                  (inspectedReg.members?.length ?? 0) * REGISTRATION_FEE_PER_PARTICIPANT_INR}
                )
              </p>
              <p className="text-slate-300">
                UTR: <span className="font-mono">{inspectedReg.paymentUtr || 'Missing'}</span>
              </p>
              <p className="text-slate-300">
                Screenshot:{' '}
                {isSafeHttpUrl(inspectedReg.paymentScreenshotUrl) ? (
                  <a
                    href={inspectedReg.paymentScreenshotUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#00C8F5] underline"
                  >
                    Open Drive Proof
                  </a>
                ) : (
                  <span className="text-slate-500">Not provided</span>
                )}
              </p>

              <div className="flex flex-wrap gap-1 pt-1">
                {(['verified', 'pending', 'flagged', 'unverified'] as PaymentVerificationStatus[]).map(
                  (pst) => (
                    <button
                      key={pst}
                      type="button"
                      onClick={() => void updatePaymentStatus(inspectedReg, pst)}
                      className={`rounded border px-2 py-1 text-[10px] uppercase ${
                        (inspectedReg.paymentVerificationStatus ?? 'unverified') === pst
                          ? 'border-emerald-400 bg-emerald-500/20 text-white'
                          : 'border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      Pay: {pst}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>

          {((inspectedReg.reviewFlags?.length ?? 0) > 0 || inspectedReg.isIncomplete) && (
            <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
              <p className="flex items-center gap-1.5 font-semibold text-amber-200">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Review Flags & Incomplete Checks</span>
              </p>
              <p className="mt-1 text-amber-100">
                {(inspectedReg.reviewFlags ?? []).map((f) => FLAG_LABELS[f] ?? f).join(' • ') ||
                  'Marked incomplete'}
                {inspectedReg.duplicateOfTeamId
                  ? ` (Matches Team ${inspectedReg.duplicateOfTeamId})`
                  : ''}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  type="text"
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Optional organizer resolution note..."
                  className="flex-1 min-w-[200px] rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => void resolveReviewFlags(inspectedReg)}
                  className="rounded bg-amber-500 px-3 py-1.5 font-semibold text-slate-950"
                >
                  Mark Flags Resolved
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Table + Search / Filters / Exports */}
      <DataTable
        rows={filteredRegistrations}
        getRowId={(r) => r.id}
        columns={regColumns}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        searchPlaceholder="Search by ref, team ID, name, email, phone, UTR, or college..."
        searchPredicate={(r, q) =>
          r.registrationRef.toLowerCase().includes(q) ||
          r.teamId.toLowerCase().includes(q) ||
          r.teamName.toLowerCase().includes(q) ||
          r.leaderEmail.toLowerCase().includes(q) ||
          (r.leaderPhone ?? '').toLowerCase().includes(q) ||
          (r.paymentUtr ?? '').toLowerCase().includes(q) ||
          (r.college ?? r.institution).toLowerCase().includes(q)
        }
        emptyMessage="No registration records match the active filters."
        toolbarExtra={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter registrations by domain"
              value={domainFilter}
              onChange={(e) => setDomainFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="all">All Domains</option>
              <option value="cybersecurity">Cybersecurity</option>
              <option value="networking">Networking</option>
              <option value="artificial-intelligence">Artificial Intelligence</option>
            </select>

            <select
              aria-label="Filter registrations by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="all">All Statuses ({registrations.length})</option>
              <option value="received">Received</option>
              <option value="confirmed">Confirmed</option>
              <option value="under_verification">Under Verification</option>
              <option value="waitlisted">Waitlisted</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              aria-label="Filter registrations by payment status"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="all">All Payments</option>
              <option value="verified">Payment Verified</option>
              <option value="pending">Payment Pending</option>
              <option value="flagged">Payment Flagged</option>
              <option value="unverified">Payment Unverified</option>
            </select>

            <select
              aria-label="Filter registrations by review completeness"
              value={reviewFilter}
              onChange={(e) => setReviewFilter(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white"
            >
              <option value="all">All Records</option>
              <option value="flagged">Flagged ({stats.flaggedTeams})</option>
              <option value="incomplete">Incomplete ({stats.incompleteTeams})</option>
              <option value="clean">Clean Only</option>
            </select>

            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={async () => {
                  const targets = registrations.filter((r) => selectedIds.includes(r.id));
                  for (const reg of targets) {
                    await adminService.updateItem(
                      'registrations',
                      reg.id,
                      { status: 'confirmed', updatedAt: new Date().toISOString() },
                      actor,
                      `Bulk confirmed selected ${reg.registrationRef}`,
                    );
                  }
                  setSelectedIds([]);
                  await onRefresh();
                  notify(`Confirmed ${targets.length} selected registration(s).`);
                }}
                className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Confirm Selected ({selectedIds.length})
              </button>
            )}

            {registrations.some((r) => r.status === 'received') && (
              <button
                type="button"
                onClick={async () => {
                  const pending = registrations.filter((r) => r.status === 'received');
                  for (const reg of pending) {
                    await adminService.updateItem(
                      'registrations',
                      reg.id,
                      { status: 'confirmed', updatedAt: new Date().toISOString() },
                      actor,
                      `Bulk approved registration ${reg.registrationRef}`,
                    );
                  }
                  await onRefresh();
                  notify(`Bulk approved ${pending.length} registration(s).`);
                }}
                className="rounded bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Bulk Approve Received ({registrations.filter((r) => r.status === 'received').length})
              </button>
            )}

            <button
              type="button"
              onClick={() => handleExport('summary_stats')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Summary Stats CSV</span>
            </button>

            <button
              type="button"
              onClick={() => handleExport('domain_wise')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Domain Counts CSV</span>
            </button>

            {canExportSensitive ? (
              <>
                <button
                  type="button"
                  onClick={() => handleExport('master')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#0878F9]/50 bg-[#0878F9]/15 px-3 py-1.5 text-xs text-white hover:border-[#00C8F5]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Master CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('participants')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Participants CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleExport('flagged_incomplete')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs text-amber-200 hover:border-amber-400"
                >
                  <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Flagged CSV</span>
                </button>
              </>
            ) : (
              <span className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1.5 text-[11px] text-slate-400">
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>Sensitive exports restricted to organizer/super_admin</span>
              </span>
            )}
          </div>
        }
      />

      {/* Registration Reporting & Print Summary */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 print:border-slate-300 print:bg-white print:text-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span
              className={`inline-block rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                reportFinalized
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
              }`}
            >
              {reportFinalized ? 'Finalized Registration Report' : 'Preliminary Registration Report'}
            </span>
            <h3 className="mt-1 font-semibold text-white print:text-slate-900">
              Shareable &amp; Printable Registration Summary
            </h3>
            <p className="text-xs text-slate-400">
              Generated {new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC • Filters:
              domain={domainFilter}, status={statusFilter}, payment={paymentFilter}, review=
              {reviewFilter} • Aggregate summary excludes private participant PII.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => setReportFinalized((prev) => !prev)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
            >
              {reportFinalized ? 'Mark Preliminary' : 'Mark Finalized'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
            >
              Print Summary
            </button>
            {canExportSensitive && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const approved = registrations.filter((r) => r.status === 'confirmed');
                    const { csv } = buildRegistrationCsvExport('participants', approved);
                    downloadRawCsv('unhackable-approved-participants.csv', csv);
                    notify(`Exported ${approved.length} approved team(s) participant list.`);
                  }}
                  className="rounded-lg border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-300 hover:border-emerald-400"
                >
                  Approved Participants CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pendingOrIncomplete = registrations.filter(
                      (r) =>
                        r.isIncomplete ||
                        r.status === 'received' ||
                        r.status === 'under_verification',
                    );
                    const { csv } = buildRegistrationCsvExport(
                      'flagged_incomplete',
                      pendingOrIncomplete,
                    );
                    downloadRawCsv('unhackable-pending-incomplete.csv', csv);
                    notify(`Exported ${pendingOrIncomplete.length} pending/incomplete record(s).`);
                  }}
                  className="rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs text-amber-200 hover:border-amber-400"
                >
                  Pending &amp; Incomplete CSV
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Organizer-Only Backup & Safe Recovery */}
      {canExportSensitive && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 print:hidden">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-white">
                Registration Backup Snapshot &amp; Non-Destructive Recovery
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Creates a timestamped JSON snapshot of imported registration records (Auth passwords,
                private keys, and live Google Form credentials are never included). Recovery merges
                only missing records by registrationRef/teamId without overwriting existing data.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const payload = createRegistrationBackupPayload(registrations, actor.email);
                const stamp = payload.exportedAt.replace(/[:.]/g, '-').slice(0, 19);
                const blob = new Blob([JSON.stringify(payload, null, 2)], {
                  type: 'application/json;charset=utf-8;',
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `unhackable-registrations-backup-${stamp}.json`;
                a.click();
                URL.revokeObjectURL(url);
                notify(`Downloaded backup snapshot (${payload.recordCount} record(s)).`);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0878F9]/50 bg-[#0878F9]/15 px-3 py-1.5 text-xs text-white hover:border-[#00C8F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Backup JSON</span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
            <input
              type="file"
              aria-label="Validate registration backup JSON"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const text = await file.text();
                setBackupValidation(validateRegistrationBackupPayload(text, registrations));
              }}
              className="text-xs text-slate-300"
            />
          </div>

          {backupValidation && (
            <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs">
              {!backupValidation.valid ? (
                <p className="text-red-300">{backupValidation.error}</p>
              ) : (
                <div className="space-y-2">
                  <p className="text-slate-200">
                    Backup Validated ({backupValidation.totalInBackup} record(s)):{' '}
                    <strong className="text-emerald-300">
                      {backupValidation.newRecordsToRestore.length} missing to restore
                    </strong>
                    , {backupValidation.alreadyPresentCount} already present,{' '}
                    {backupValidation.invalidEntries} invalid skipped.
                  </p>
                  <button
                    type="button"
                    disabled={
                      restoringBackup || backupValidation.newRecordsToRestore.length === 0
                    }
                    onClick={async () => {
                      setRestoringBackup(true);
                      try {
                        const now = new Date().toISOString();
                        for (const rec of backupValidation.newRecordsToRestore) {
                          const payload = Object.fromEntries(
                            Object.entries(rec).filter(([k]) => k !== 'id'),
                          );
                          await adminService.createItem(
                            'registrations',
                            { ...payload, updatedAt: now },
                            actor,
                            `Recovered missing registration ${rec.registrationRef} (${rec.teamId}) from backup`,
                          );
                        }
                        const restoredCount = backupValidation.newRecordsToRestore.length;
                        setBackupValidation(null);
                        await onRefresh();
                        notify(`Safely merged ${restoredCount} missing record(s) from backup.`);
                      } finally {
                        setRestoringBackup(false);
                      }
                    }}
                    className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
                  >
                    {restoringBackup
                      ? 'Restoring...'
                      : `Restore ${backupValidation.newRecordsToRestore.length} Missing Record(s)`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TeamsAndCorrectionsTab({
  teams,
  corrections,
  actor,
  onRefresh,
  notify,
}: {
  teams: TeamRecord[];
  corrections: ProfileCorrectionRequest[];
  actor: Actor;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [roomDrafts, setRoomDrafts] = useState<Record<string, string>>({});
  const [selectedTeam, setSelectedTeam] = useState<TeamRecord | null>(null);

  const handleReviewCorrection = async (req: ProfileCorrectionRequest, approved: boolean) => {
    const now = new Date().toISOString();
    await adminService.updateItem(
      'profile_corrections',
      req.id,
      {
        status: approved ? 'approved' : 'rejected',
        reviewedByEmail: actor.email,
        updatedAt: now,
      },
      actor,
      `${approved ? 'Approved' : 'Rejected'} correction for ${req.teamId}`,
    );

    if (approved && (req.field === 'teamName' || req.field === 'trackSlug')) {
      await adminService.updateItem(
        'teams',
        req.teamId,
        { [req.field]: req.requestedValue, updatedAt: now },
        actor,
        `Applied ${req.field} update for ${req.teamId}`,
      );
    }

    await onRefresh();
    notify(`Correction ${approved ? 'approved' : 'rejected'}.`);
  };

  const teamColumns: DataTableColumn<TeamRecord>[] = [
    {
      key: 'team',
      header: 'Team',
      sortValue: (t) => t.teamName,
      render: (t) => (
        <div>
          <span className="font-mono text-[10px] text-[#00C8F5]">{t.teamId}</span>
          <p className="font-semibold text-white">{t.teamName}</p>
          <p className="text-[11px] text-slate-400">
            {t.trackSlug} • {t.memberUids.length} active member(s)
          </p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Check-In',
      sortValue: (t) => (t.checkedIn ? 1 : 0),
      render: (t) => (
        <span
          className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
            t.checkedIn ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'
          }`}
        >
          {t.checkedIn ? 'Checked In' : 'Pending'}
        </span>
      ),
    },
    {
      key: 'room',
      header: 'Room / Bay',
      sortValue: (t) => t.venueRoom ?? '',
      render: (t) => (
        <div className="flex items-center gap-1.5">
          <input
            value={roomDrafts[t.teamId] ?? t.venueRoom ?? ''}
            onChange={(e) =>
              setRoomDrafts((prev) => ({ ...prev, [t.teamId]: e.target.value }))
            }
            placeholder="Assign Room/Bay"
            className="w-32 rounded border border-slate-700 bg-slate-950 px-2 py-1 text-xs text-white"
          />
          <button
            type="button"
            onClick={async () => {
              await adminService.updateItem(
                'teams',
                t.teamId,
                {
                  venueRoom: roomDrafts[t.teamId] ?? '',
                  updatedAt: new Date().toISOString(),
                },
                actor,
                `Assigned room for ${t.teamId}`,
              );
              await onRefresh();
              notify(`Room updated for ${t.teamId}`);
            }}
            className="rounded border border-slate-700 px-2 py-1 text-[11px] text-white hover:border-[#00C8F5]"
          >
            Save Room
          </button>
        </div>
      ),
    },
    {
      key: 'profile',
      header: 'Details',
      render: (t) => (
        <button
          type="button"
          onClick={() => setSelectedTeam(t)}
          className="inline-flex items-center gap-1 rounded border border-slate-700 px-2.5 py-1 text-[11px] text-[#00C8F5] hover:border-[#00C8F5]"
        >
          <Eye className="h-3 w-3" aria-hidden="true" />
          <span>Profile</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <Users className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Sensitive Profile Correction Requests</span>
        </h2>
        {corrections.length === 0 ? (
          <p className="text-xs text-slate-400">No correction requests submitted.</p>
        ) : (
          corrections.map((c) => (
            <div
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs"
            >
              <div>
                <span className="font-mono text-[#00C8F5]">
                  {c.teamId} • {c.field} • {c.status}
                </span>
                <p className="mt-1 text-white">
                  Requested: <strong>{c.requestedValue}</strong> ({c.reason})
                </p>
              </div>
              {c.status === 'pending' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void handleReviewCorrection(c, true)}
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-white"
                  >
                    <Check className="h-3 w-3" aria-hidden="true" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleReviewCorrection(c, false)}
                    className="inline-flex items-center gap-1 rounded border border-red-700 px-2.5 py-1 text-red-300"
                  >
                    <X className="h-3 w-3" aria-hidden="true" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <DataTable
        rows={teams}
        getRowId={(t) => t.teamId}
        columns={teamColumns}
        searchPlaceholder="Search teams by ID, name, track, or room..."
        searchPredicate={(t, q) =>
          t.teamId.toLowerCase().includes(q) ||
          t.teamName.toLowerCase().includes(q) ||
          t.trackSlug.toLowerCase().includes(q) ||
          (t.venueRoom ?? '').toLowerCase().includes(q)
        }
      />

      {/* Individual Organizer Team Profile Panel */}
      {selectedTeam && (
        <div
          role="dialog"
          aria-label={`Team profile ${selectedTeam.teamName}`}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/70 backdrop-blur-xs"
        >
          <div className="h-full w-full max-w-md overflow-y-auto border-l border-slate-800 bg-[#03122E] p-6 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                  Team Profile // {selectedTeam.teamId}
                </span>
                <h3 className="mt-1 text-lg font-bold text-white">{selectedTeam.teamName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
                aria-label="Close team profile"
                className="rounded border border-slate-700 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <dl className="mt-5 space-y-3">
              <div className="flex justify-between">
                <dt className="text-slate-400">Institution</dt>
                <dd className="text-white">{selectedTeam.institution}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Track</dt>
                <dd className="text-white">{selectedTeam.trackSlug}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Registration Status</dt>
                <dd className="text-[#00C8F5] uppercase">{selectedTeam.registrationStatus}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Leader Email</dt>
                <dd className="text-white">{selectedTeam.leaderEmail}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Project Title</dt>
                <dd className="text-white">{selectedTeam.projectTitle || 'Not set'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Assigned Room</dt>
                <dd className="text-white">{selectedTeam.venueRoom ?? 'Unassigned'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Checked In</dt>
                <dd className="text-white">{selectedTeam.checkedIn ? 'Yes' : 'No'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Activated Member UIDs</dt>
                <dd className="font-mono text-white">{selectedTeam.memberUids.length}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}

export function CheckInTab({
  teams,
  roster,
  actor,
  notify,
  onRefresh,
}: {
  teams: TeamRecord[];
  roster?: CheckInRosterItem[];
  actor?: Actor;
  notify: (msg: string) => void;
  onRefresh: () => Promise<void>;
}) {
  const [tokenInput, setTokenInput] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
  const [reconcilePlan, setReconcilePlan] = useState<OfflineReconciliationPlan | null>(null);
  const [reconciling, setReconciling] = useState(false);
  const [resultState, setResultState] = useState<{
    type: 'success' | 'warning' | 'error';
    msg: string;
  } | null>(null);
  const cameraSupported = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  const displayRoster: CheckInRosterItem[] =
    roster && roster.length > 0
      ? roster
      : teams.map((t) => ({
          teamId: t.teamId,
          teamName: t.teamName,
          trackSlug: t.trackSlug,
          venueRoom: t.venueRoom ?? null,
          reportingDesk: t.reportingDesk ?? null,
          checkedIn: t.checkedIn,
          checkedInAt: t.checkedInAt ?? null,
        }));

  const checkedInCount = displayRoster.filter((t) => t.checkedIn).length;

  const filteredRoster = displayRoster.filter((item) => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      item.teamId.toLowerCase().includes(q) ||
      item.teamName.toLowerCase().includes(q) ||
      item.trackSlug.toLowerCase().includes(q)
    );
  });

  const handleQrCheckIn = async (e: FormEvent) => {
    e.preventDefault();
    setResultState(null);
    const functions = await getFirebaseFunctions();
    if (!functions) return;
    try {
      const { httpsCallable } = await import('firebase/functions');
      const fn = httpsCallable<
        { opaqueToken: string; method: 'qr' | 'manual' },
        { alreadyCheckedIn: boolean; teamId: string; checkedInAt: string }
      >(functions, 'verifyAndCheckInPass');
      const res = await fn({ opaqueToken: tokenInput.trim(), method: 'qr' });
      setTokenInput('');
      await onRefresh();
      const msg = res.data.alreadyCheckedIn
        ? `Duplicate scan: Team ${res.data.teamId} already checked in at ${new Date(res.data.checkedInAt).toLocaleTimeString()}.`
        : `Confirmed check-in for Team ${res.data.teamId}.`;
      setResultState({ type: res.data.alreadyCheckedIn ? 'warning' : 'success', msg });
      notify(msg);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Invalid, revoked, or unrecognized participant pass token.';
      setResultState({ type: 'error', msg });
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleQrCheckIn(e)}
        className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-semibold text-white">
            <QrCode className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
            <span>Verify Digital Pass QR / Manual Token</span>
          </h2>
          <span className="font-mono text-xs text-emerald-300">
            Attendance: {checkedInCount} / {displayRoster.length} checked in
          </span>
        </div>
        <p className="text-xs text-slate-400">
          {cameraSupported
            ? 'Scanner ready — scan pass QR or enter manual fallback token below.'
            : 'Manual fallback active — enter or scan participant pass token below.'}
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Scan or paste UNH27-... pass token"
            className="min-w-[260px] flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
          <button
            type="submit"
            className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
          >
            Verify &amp; Check In
          </button>
        </div>
        {resultState && (
          <p
            role="status"
            className={`rounded-lg border px-3 py-2 text-xs ${
              resultState.type === 'success'
                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                : resultState.type === 'warning'
                  ? 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                  : 'border-red-500/40 bg-red-950/30 text-red-200'
            }`}
          >
            {resultState.msg}
          </p>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-slate-400">
          Minimal Check-In Roster ({filteredRoster.length}) — PII &amp; raw tokens hidden
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const escapeHtml = (value: string) =>
                value
                  .replace(/&/g, '&amp;')
                  .replace(/</g, '&lt;')
                  .replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;');
              const rowsHtml = filteredRoster
                .map(
                  (item) => `
                  <tr>
                    <td>${escapeHtml(item.teamId)}</td>
                    <td>${escapeHtml(item.teamName)}</td>
                    <td>${escapeHtml(item.trackSlug)}</td>
                    <td>${escapeHtml(item.venueRoom ?? 'TBD')}</td>
                    <td>${escapeHtml(item.reportingDesk ?? 'TBD')}</td>
                    <td>${item.checkedIn ? 'Checked In' : 'Pending'}</td>
                    <td class="sig"></td>
                  </tr>`,
                )
                .join('');
              const popup = window.open('', '_blank', 'width=960,height=720');
              if (!popup) {
                notify('Popup blocked — allow popups to print the check-in sheet.');
                return;
              }
              popup.document.write(`<!doctype html>
<html>
<head>
  <title>UNHACKABLE 2027 — Room &amp; Check-In Sheet</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 24px; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    p { font-size: 12px; color: #475569; margin: 0 0 16px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
    th { background: #f1f5f9; }
    .sig { width: 140px; }
    @media print { button { display: none; } body { margin: 12px; } }
  </style>
</head>
<body>
  <button onclick="window.print()" style="margin-bottom:12px;padding:6px 12px;">Print Sheet</button>
  <h1>UNHACKABLE 2027 — Event-Day Room &amp; Check-In Sheet</h1>
  <p>Generated: ${escapeHtml(new Date().toLocaleString())} · Teams listed: ${filteredRoster.length} · PII &amp; raw tokens omitted</p>
  <table>
    <thead>
      <tr>
        <th>Team ID</th>
        <th>Team Name</th>
        <th>Domain</th>
        <th>Room</th>
        <th>Desk</th>
        <th>Status</th>
        <th>Signature</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`);
              popup.document.close();
              notify(`Opened printable check-in sheet (${filteredRoster.length} team(s)).`);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Room &amp; Check-In Sheet</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const { filename, csv } =
                teams.length > 0
                  ? buildOfflineAttendanceRosterCsv(teams)
                  : {
                      filename: 'unhackable-offline-attendance-roster.csv',
                      csv: serializeCsv(
                        ['teamId', 'teamName', 'domain', 'venueRoom', 'checkedIn', 'checkedInAt'],
                        displayRoster.map((r) => [
                          r.teamId,
                          r.teamName,
                          r.trackSlug,
                          r.venueRoom ?? '',
                          r.checkedIn ? 'yes' : 'no',
                          r.checkedInAt ?? '',
                        ]),
                      ),
                    };
              downloadRawCsv(filename, csv);
              notify(`Exported minimal offline attendance roster (${displayRoster.length} team(s)).`);
            }}
            className="inline-flex items-center gap-1.5 rounded border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export Minimal Offline Roster CSV</span>
          </button>
          <input
            type="search"
            value={rosterSearch}
            onChange={(e) => setRosterSearch(e.target.value)}
            placeholder="Filter by Team ID or Name..."
            aria-label="Filter check-in roster"
            className="rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
          />
        </div>
      </div>

      {actor && teams.length > 0 && (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs">
          <p className="font-semibold text-white">Offline Check-In Reconciliation</p>
          <p className="mt-1 text-slate-400">
            Upload an offline attendance CSV (<code>teamId, checkedIn, checkedInAt</code>) to sync
            pending teams without creating duplicate check-in records.
          </p>
          <input
            type="file"
            aria-label="Upload offline check-in CSV"
            accept=".csv"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              const { rows } = parseCsvText(text);
              setReconcilePlan(planOfflineCheckInReconciliation(rows, teams));
            }}
            className="mt-3 block text-xs text-slate-300"
          />
          {reconcilePlan && (
            <div className="mt-3 space-y-2 rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-slate-200">
                Ready to check in: <strong className="text-emerald-300">{reconcilePlan.toCheckIn.length}</strong> •
                Already checked in (skipped): <strong>{reconcilePlan.alreadyCheckedInSkipped.length}</strong> •
                Unknown IDs: <strong className="text-amber-300">{reconcilePlan.unknownTeamIds.length}</strong>
              </p>
              <button
                type="button"
                disabled={reconciling || reconcilePlan.toCheckIn.length === 0}
                onClick={async () => {
                  setReconciling(true);
                  try {
                    const now = new Date().toISOString();
                    for (const item of reconcilePlan.toCheckIn) {
                      await adminService.updateItem(
                        'teams',
                        item.teamId,
                        {
                          checkedIn: true,
                          checkedInAt: item.checkedInAt || now,
                          updatedAt: now,
                        },
                        actor,
                        `Offline check-in reconciled for ${item.teamId}`,
                      );
                    }
                    const applied = reconcilePlan.toCheckIn.length;
                    setReconcilePlan(null);
                    await onRefresh();
                    notify(`Reconciled ${applied} offline check-in(s) safely.`);
                  } finally {
                    setReconciling(false);
                  }
                }}
                className="rounded bg-emerald-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
              >
                {reconciling ? 'Reconciling...' : `Apply ${reconcilePlan.toCheckIn.length} Check-In(s)`}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredRoster.map((t) => (
          <div key={t.teamId} className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[#00C8F5]">{t.teamId}</span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] uppercase ${
                  t.checkedIn
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {t.checkedIn ? 'Checked In' : 'Pending'}
              </span>
            </div>
            <p className="mt-1.5 font-semibold text-white">{t.teamName}</p>
            <p className="mt-0.5 text-slate-400">
              {t.trackSlug} {t.venueRoom ? `• ${t.venueRoom}` : ''}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SupportQueueTab({
  tickets,
  actor,
  onRefresh,
  notify,
}: {
  tickets: SupportTicket[];
  actor: Actor;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [kindFilter, setKindFilter] = useState<'all' | 'support' | 'feedback'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesByTicket, setNotesByTicket] = useState<Record<string, SupportInternalNote[]>>({});
  const [openNotesId, setOpenNotesId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const toggleInternalNotes = async (ticketId: string) => {
    if (openNotesId === ticketId) {
      setOpenNotesId(null);
      return;
    }
    setOpenNotesId(ticketId);
    const notes = await adminService.listTicketInternalNotes(ticketId);
    setNotesByTicket((prev) => ({ ...prev, [ticketId]: notes }));
  };

  const visibleTickets = tickets.filter((t) => {
    const isFeedback = t.subject.startsWith('Post-Event Feedback');
    if (kindFilter === 'feedback' && !isFeedback) return false;
    if (kindFilter === 'support' && isFeedback) return false;
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      t.ticketCode.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.createdByEmail.toLowerCase().includes(q) ||
      (t.teamId ?? '').toLowerCase().includes(q);
    return matchesStatus && matchesPriority && matchesQuery;
  });

  const openCount = tickets.filter((t) => t.status === 'open').length;
  const inProgressCount = tickets.filter((t) => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs">
          <span className="font-mono text-[10px] text-amber-300 uppercase">Open</span>
          <p className="mt-0.5 text-lg font-bold text-white">{openCount}</p>
        </div>
        <div className="rounded-lg border border-[#0878F9]/30 bg-[#0878F9]/5 px-3.5 py-2.5 text-xs">
          <span className="font-mono text-[10px] text-[#00C8F5] uppercase">In Progress</span>
          <p className="mt-0.5 text-lg font-bold text-white">{inProgressCount}</p>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5 text-xs">
          <span className="font-mono text-[10px] text-emerald-300 uppercase">Resolved / Closed</span>
          <p className="mt-0.5 text-lg font-bold text-white">{resolvedCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <LifeBuoy className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Support Ticket Inbox ({visibleTickets.length}/{tickets.length})</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ticket, email, team..."
            aria-label="Search support tickets"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
          />
          <select
            aria-label="Filter support type"
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as 'all' | 'support' | 'feedback')}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
          >
            <option value="all">All Types</option>
            <option value="support">Support Tickets</option>
            <option value="feedback">Post-Event Feedback</option>
          </select>
          <select
            aria-label="Filter support priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
          <select
            aria-label="Filter support tickets"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      {visibleTickets.length === 0 ? (
        <p className="text-xs text-slate-400">No support tickets match the current filter.</p>
      ) : (
        visibleTickets.map((t) => (
          <div
            key={t.id}
            className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[#00C8F5]">
                {t.ticketCode} • {t.category} • {t.status}
              </span>
              <span className="text-slate-400">
                {t.createdByEmail} {t.assignedToEmail ? `• Assigned: ${t.assignedToEmail}` : ''}
              </span>
            </div>
            <p className="text-sm font-semibold text-white">{t.subject}</p>
            <p className="text-slate-300">{t.description}</p>

            {t.messages?.length > 0 && (
              <div className="space-y-1.5 border-t border-slate-800 pt-2">
                {t.messages.map((m) => (
                  <div key={m.id} className="rounded bg-slate-950 px-3 py-1.5">
                    <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                      {m.senderRole}:{' '}
                    </span>
                    <span className="text-slate-200">{m.body}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                value={replyDrafts[t.id] ?? ''}
                onChange={(e) =>
                  setReplyDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                }
                placeholder="Write organizer response..."
                className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-white"
              />
              <button
                type="button"
                onClick={async () => {
                  const text = (replyDrafts[t.id] ?? '').trim();
                  if (!text) return;
                  const now = new Date().toISOString();
                  await adminService.updateItem(
                    'support_tickets',
                    t.id,
                    {
                      status: 'in_progress',
                      assignedToEmail: actor.email,
                      messages: [
                        ...(t.messages ?? []),
                        {
                          id: `msg-${Date.now()}`,
                          senderUid: actor.uid,
                          senderEmail: actor.email,
                          senderRole: 'organizer',
                          body: text,
                          createdAt: now,
                        },
                      ],
                      updatedAt: now,
                    },
                    actor,
                    `Replied to ticket ${t.ticketCode}`,
                  );
                  setReplyDrafts((prev) => ({ ...prev, [t.id]: '' }));
                  await onRefresh();
                  notify(`Reply sent on ${t.ticketCode}`);
                }}
                className="rounded bg-[#0878F9] px-3 py-1.5 font-semibold text-white"
              >
                Reply
              </button>
              <button
                type="button"
                onClick={async () => {
                  await adminService.updateItem(
                    'support_tickets',
                    t.id,
                    { status: 'resolved', updatedAt: new Date().toISOString() },
                    actor,
                    `Resolved ticket ${t.ticketCode}`,
                  );
                  await onRefresh();
                  notify(`Resolved ${t.ticketCode}`);
                }}
                className="rounded border border-emerald-600 px-3 py-1.5 text-emerald-300"
              >
                Resolve
              </button>
              <button
                type="button"
                onClick={async () => {
                  await adminService.updateItem(
                    'support_tickets',
                    t.id,
                    { priority: 'urgent', updatedAt: new Date().toISOString() },
                    actor,
                    `Escalated ticket ${t.ticketCode} to urgent`,
                  );
                  await onRefresh();
                  notify(`Escalated ${t.ticketCode} to urgent`);
                }}
                className="rounded border border-red-500/40 px-3 py-1.5 text-red-300 hover:bg-red-950/30"
              >
                Escalate
              </button>
              <button
                type="button"
                onClick={() => void toggleInternalNotes(t.id)}
                className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/30 px-3 py-1.5 text-amber-200 hover:border-amber-400"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                <span>{openNotesId === t.id ? 'Hide Internal Notes' : 'Internal Notes'}</span>
              </button>
            </div>

            {openNotesId === t.id && (
              <div className="mt-3 space-y-2.5 rounded-lg border border-amber-500/25 bg-amber-950/15 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-amber-300 uppercase">
                    Internal Organizer Notes (Hidden from Participants)
                  </span>
                </div>
                {(notesByTicket[t.id] ?? []).length === 0 ? (
                  <p className="text-[11px] text-slate-400">No internal notes recorded yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {(notesByTicket[t.id] ?? []).map((n) => (
                      <div key={n.id} className="rounded border border-slate-800 bg-slate-950 px-2.5 py-1.5">
                        <span className="font-mono text-[10px] text-amber-300">{n.authorEmail}: </span>
                        <span className="text-slate-200">{n.body}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    value={noteDrafts[t.id] ?? ''}
                    onChange={(e) =>
                      setNoteDrafts((prev) => ({ ...prev, [t.id]: e.target.value }))
                    }
                    placeholder="Add private organizer note..."
                    className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const body = (noteDrafts[t.id] ?? '').trim();
                      if (!body) return;
                      await adminService.addTicketInternalNote(t.id, body, actor);
                      setNoteDrafts((prev) => ({ ...prev, [t.id]: '' }));
                      const refreshed = await adminService.listTicketInternalNotes(t.id);
                      setNotesByTicket((prev) => ({ ...prev, [t.id]: refreshed }));
                      notify(`Internal note saved on ${t.ticketCode}`);
                    }}
                    className="rounded bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-500"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export function OrganizerTasksTab({
  tasks,
  organizers = [],
  actor,
  onRefresh,
  notify,
}: {
  tasks: OrganizerTask[];
  organizers?: OrganizerRecord[];
  actor: Actor;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [title, setTitle] = useState('');
  const [area, setArea] = useState<OrganizerTask['area']>('general');
  const [priority, setPriority] = useState<OrganizerTask['priority']>('normal');
  const [assignedToEmail, setAssignedToEmail] = useState(actor.email);
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrganizerTaskStatus>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editPriority, setEditPriority] = useState<OrganizerTask['priority']>('normal');

  const activeOrganizers = organizers.filter((o) => o.active);
  const organizerEmails = Array.from(
    new Set([actor.email, ...activeOrganizers.map((o) => o.email)]),
  );

  const visibleTasks = tasks.filter((t) => {
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchesAssignee = assigneeFilter === 'all' || t.assignedToEmail === assigneeFilter;
    return matchesStatus && matchesAssignee;
  });

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    await adminService.createItem(
      'organizer_tasks',
      {
        title: title.trim(),
        area,
        priority,
        status: 'todo',
        assignedToEmail: assignedToEmail.trim(),
        ...(dueDate ? { dueAt: `${dueDate}T18:00:00+05:30` } : {}),
        notes: notes.trim(),
        createdByEmail: actor.email,
        createdAt: now,
        updatedAt: now,
      },
      actor,
      `Assigned task: ${title.trim()}`,
    );
    setTitle('');
    setDueDate('');
    setNotes('');
    await onRefresh();
    notify('Organizer task assigned.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleCreate(e)}
        className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5"
      >
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <CheckSquare className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Assign Organizer Task</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title (e.g., Verify registration desk)"
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white sm:col-span-2"
          />
          <select
            aria-label="Task area"
            value={area}
            onChange={(e) => setArea(e.target.value as OrganizerTask['area'])}
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            <option value="general">General</option>
            <option value="check_in">Check-In</option>
            <option value="content">Content</option>
            <option value="support">Support</option>
            <option value="venue">Venue</option>
            <option value="judging">Judging</option>
          </select>
          <select
            aria-label="Task priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as OrganizerTask['priority'])}
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            <option value="low">Low Priority</option>
            <option value="normal">Normal Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            aria-label="Assign to organizer"
            value={assignedToEmail}
            onChange={(e) => setAssignedToEmail(e.target.value)}
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          >
            {organizerEmails.map((em) => {
              const org = activeOrganizers.find((o) => o.email === em);
              return (
                <option key={em} value={em}>
                  {org ? `${org.displayName} (${org.role.replace('_', ' ')})` : em}
                </option>
              );
            })}
          </select>
          <input
            type="date"
            aria-label="Task due date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional operational notes..."
            className="rounded border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </form>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">
            Task Board ({visibleTasks.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter tasks by assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="all">All Assignees</option>
              {organizerEmails.map((em) => (
                <option key={em} value={em}>
                  {em}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter organizer tasks"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | OrganizerTaskStatus)}
              className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="all">All Statuses</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
        </div>

        {visibleTasks.length === 0 ? (
          <p className="text-xs text-slate-400">No organizer tasks in this view.</p>
        ) : (
          visibleTasks.map((task) => (
            <div
              key={task.id}
              className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs"
            >
              {editingId === task.id ? (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                  />
                  <select
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                  >
                    {organizerEmails.map((em) => (
                      <option key={em} value={em}>
                        {em}
                      </option>
                    ))}
                  </select>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as OrganizerTask['priority'])}
                    className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-white"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await adminService.updateItem(
                        'organizer_tasks',
                        task.id,
                        {
                          title: editTitle.trim(),
                          assignedToEmail: editAssignee,
                          priority: editPriority,
                          updatedAt: new Date().toISOString(),
                        },
                        actor,
                        `Updated task ${editTitle.trim()}`,
                      );
                      setEditingId(null);
                      await onRefresh();
                      notify('Task updated.');
                    }}
                    className="rounded bg-[#0878F9] px-3 py-1.5 font-semibold text-white"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded border border-slate-700 px-2.5 py-1.5 text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                      {task.area} • {task.priority} • {task.status.replace('_', ' ')}
                      {task.dueAt ? ` • Due ${new Date(task.dueAt).toLocaleDateString()}` : ''}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-white">{task.title}</p>
                    <p className="mt-0.5 text-slate-400">
                      Assigned: {task.assignedToEmail || 'Unassigned'}
                      {task.notes ? ` — ${task.notes}` : ''}
                      {task.status === 'done' ? ` • Completed ${new Date(task.updatedAt).toLocaleDateString()}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(task.id);
                        setEditTitle(task.title);
                        setEditAssignee(task.assignedToEmail);
                        setEditPriority(task.priority);
                      }}
                      className="rounded border border-slate-700 px-2.5 py-1 text-slate-200 hover:border-[#00C8F5]"
                    >
                      Edit
                    </button>
                    {task.status !== 'done' && (
                      <button
                        type="button"
                        onClick={async () => {
                          const nextStatus: OrganizerTaskStatus =
                            task.status === 'todo' ? 'in_progress' : 'done';
                          await adminService.updateItem(
                            'organizer_tasks',
                            task.id,
                            { status: nextStatus, updatedAt: new Date().toISOString() },
                            actor,
                            `Updated task ${task.title} to ${nextStatus}`,
                          );
                          await onRefresh();
                          notify(`Task moved to ${nextStatus.replace('_', ' ')}`);
                        }}
                        className="rounded border border-emerald-500/40 px-2.5 py-1 text-emerald-300 hover:bg-emerald-950/30"
                      >
                        {task.status === 'todo' ? 'Start' : 'Mark Done'}
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete task ${task.title}`}
                      onClick={async () => {
                        await adminService.deleteItem(
                          'organizer_tasks',
                          task.id,
                          actor,
                          `Deleted task ${task.title}`,
                        );
                        await onRefresh();
                        notify('Task removed.');
                      }}
                      className="rounded border border-red-500/40 p-1.5 text-red-300 hover:bg-red-950/30"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
