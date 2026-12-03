import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, Download, Eye, LifeBuoy, QrCode, Upload, Users, X } from 'lucide-react';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { adminService } from '@/services/adminService';
import { getFirebaseFunctions } from '@/services/firebaseClient';
import type {
  ProfileCorrectionRequest,
  RegistrationRecord,
  RegistrationStatusType,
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
  notify,
  onRefresh,
}: {
  teams: TeamRecord[];
  notify: (msg: string) => void;
  onRefresh: () => Promise<void>;
}) {
  const [tokenInput, setTokenInput] = useState('');
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const cameraSupported = typeof window !== 'undefined' && 'BarcodeDetector' in window;

  const handleQrCheckIn = async (e: FormEvent) => {
    e.preventDefault();
    const functions = await getFirebaseFunctions();
    if (!functions) return;
    const { httpsCallable } = await import('firebase/functions');
    const fn = httpsCallable<
      { opaqueToken: string; method: 'qr' | 'manual' },
      { alreadyCheckedIn: boolean; teamId: string; checkedInAt: string }
    >(functions, 'verifyAndCheckInPass');
    const res = await fn({ opaqueToken: tokenInput.trim(), method: 'qr' });
    setTokenInput('');
    await onRefresh();
    const msg = res.data.alreadyCheckedIn
      ? `Duplicate scan: Team ${res.data.teamId} already checked in at ${res.data.checkedInAt}.`
      : `Confirmed check-in for Team ${res.data.teamId}.`;
    setResultMsg(msg);
    notify(msg);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleQrCheckIn(e)}
        className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-5"
      >
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <QrCode className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Verify Digital Pass QR / Opaque Token</span>
        </h2>
        <p className="text-xs text-slate-400">
          Camera QR status:{' '}
          {cameraSupported
            ? 'BarcodeDetector supported in this browser; scan or paste token below.'
            : 'Using manual opaque-token / USB scanner entry (camera BarcodeDetector unavailable in this browser).'}
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Scan or paste UNH27-... opaque pass token"
            className="min-w-[260px] flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
          />
          <button
            type="submit"
            className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
          >
            Verify &amp; Check In
          </button>
        </div>
        {resultMsg && (
          <p role="status" className="text-xs text-emerald-300">
            {resultMsg}
          </p>
        )}
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {teams.map((t) => (
          <div key={t.teamId} className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-xs">
            <span className="font-mono text-[#00C8F5]">{t.teamId}</span>
            <p className="mt-1 font-semibold text-white">{t.teamName}</p>
            <p className="mt-1 text-slate-400">
              Status: {t.checkedIn ? `Checked In (${t.checkedInAt ?? ''})` : 'Pending'}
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

  const visibleTickets =
    statusFilter === 'all' ? tickets : tickets.filter((t) => t.status === statusFilter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <LifeBuoy className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Support Ticket Inbox ({tickets.length})</span>
        </h2>
        <select
          aria-label="Filter support tickets"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
        >
          <option value="all">All Tickets</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>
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
            </div>
          </div>
        ))
      )}
    </div>
  );
}
