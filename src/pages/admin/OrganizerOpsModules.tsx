import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Check,
  CheckSquare,
  Download,
  Eye,
  LifeBuoy,
  Lock,
  Plus,
  QrCode,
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
  OrganizerTask,
  OrganizerTaskStatus,
  ProfileCorrectionRequest,
  RegistrationRecord,
  RegistrationStatusType,
  SupportInternalNote,
  SupportTicket,
  TeamRecord,
} from '@/types/portal';
import {
  DEFAULT_COLUMN_MAPPING,
  parseSpreadsheetFile,
  validateImportRows,
  type ParsedImportPreview,
} from '@/utils/registrationImport';

interface Actor {
  uid: string;
  email: string;
}

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function RegistrationImportTab({
  registrations,
  actor,
  onRefresh,
  notify,
}: {
  registrations: RegistrationRecord[];
  actor: Actor;
  onRefresh: () => Promise<void>;
  notify: (msg: string) => void;
}) {
  const [preview, setPreview] = useState<ParsedImportPreview | null>(null);
  const [fileName, setFileName] = useState('');
  const [committing, setCommitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const { rows } = await parseSpreadsheetFile(file);
    setPreview(validateImportRows(rows, DEFAULT_COLUMN_MAPPING));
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
          invalidCount: preview.invalidRows.length,
          status: 'committed',
          createdAt: now,
        },
        actor,
        `Imported batch ${fileName} (${preview.validRecords.length} valid)`,
      );

      for (const rec of preview.validRecords) {
        await adminService.createItem(
          'registrations',
          {
            ...rec,
            importBatchId: batchId,
            createdAt: now,
            updatedAt: now,
          },
          actor,
          `Imported registration ${rec.registrationRef} (${rec.teamId})`,
        );
      }
      setPreview(null);
      await onRefresh();
      notify(`Imported ${preview.validRecords.length} registration(s).`);
    } finally {
      setCommitting(false);
    }
  };

  const updateRegStatus = async (reg: RegistrationRecord, status: RegistrationStatusType) => {
    await adminService.updateItem(
      'registrations',
      reg.id,
      { status, updatedAt: new Date().toISOString() },
      actor,
      `Set registration ${reg.registrationRef} status to ${status}`,
    );
    await onRefresh();
    notify(`Updated ${reg.registrationRef} to ${status}.`);
  };

  const filteredRegistrations =
    statusFilter === 'all'
      ? registrations
      : registrations.filter((r) => r.status === statusFilter);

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
            {reg.teamId} • {reg.trackSlug}
          </p>
        </div>
      ),
    },
    {
      key: 'members',
      header: 'Members',
      sortValue: (r) => r.members.length,
      render: (reg) => (
        <span className="text-slate-300">
          {reg.members.length} ({reg.leaderEmail})
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (r) => r.status,
      render: (reg) => (
        <span className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-[10px] text-[#00C8F5] uppercase">
          {reg.status}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (reg) => (
        <div className="flex flex-wrap gap-1">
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
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <Upload className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Import Approved Registrations (CSV / XLSX)</span>
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Expected columns:{' '}
          <code>registrationRef, teamId, teamName, institution, track, leaderEmail, leaderName, memberEmails</code>
        </p>

        <input
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => void handleFile(e)}
          className="mt-4 block text-xs text-slate-300"
        />

        {preview && (
          <div className="mt-4 space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4 text-xs">
            <p className="text-slate-200">
              Preview: <strong>{preview.validRecords.length}</strong> valid rows,{' '}
              <strong className="text-amber-300">{preview.invalidRows.length}</strong> invalid rows.
            </p>
            {preview.invalidRows.length > 0 && (
              <ul className="max-h-32 overflow-y-auto text-red-300">
                {preview.invalidRows.map((inv) => (
                  <li key={inv.rowNumber}>
                    Row {inv.rowNumber}: {inv.errors.join(', ')}
                  </li>
                ))}
              </ul>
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

      <DataTable
        rows={filteredRegistrations}
        getRowId={(r) => r.id}
        columns={regColumns}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        searchPlaceholder="Search by ref, team ID, name, or leader..."
        searchPredicate={(r, q) =>
          r.registrationRef.toLowerCase().includes(q) ||
          r.teamId.toLowerCase().includes(q) ||
          r.teamName.toLowerCase().includes(q) ||
          r.leaderEmail.toLowerCase().includes(q)
        }
        toolbarExtra={
          <>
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
              onClick={() =>
                downloadCsv(
                  'unhackable-registrations-summary.csv',
                  ['registrationRef', 'teamId', 'teamName', 'track', 'status', 'memberCount'],
                  filteredRegistrations.map((r) => [
                    r.registrationRef,
                    r.teamId,
                    r.teamName,
                    r.trackSlug,
                    r.status,
                    String(r.members.length),
                  ]),
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-[#00C8F5]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Summary CSV</span>
            </button>
          </>
        }
      />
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
  notify,
  onRefresh,
}: {
  teams: TeamRecord[];
  roster?: CheckInRosterItem[];
  notify: (msg: string) => void;
  onRefresh: () => Promise<void>;
}) {
  const [tokenInput, setTokenInput] = useState('');
  const [rosterSearch, setRosterSearch] = useState('');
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
        <input
          type="search"
          value={rosterSearch}
          onChange={(e) => setRosterSearch(e.target.value)}
          placeholder="Filter by Team ID or Name..."
          aria-label="Filter check-in roster"
          className="rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-white"
        />
      </div>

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

  return (
    <div className="space-y-4">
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
