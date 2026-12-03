import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Check, LifeBuoy, QrCode, Upload, Users, X } from 'lucide-react';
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
          importedByEmail: actor.email,
          totalRows: preview.totalRows,
          validRows: preview.validRecords.length,
          invalidRows: preview.invalidRows.length,
          createdAt: now,
        },
        actor,
        `Imported batch ${fileName} (${preview.validRecords.length} valid)`,
      );

      for (const rec of preview.validRecords) {
        await adminService.setNamedItem(
          'registrations',
          rec.teamId,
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
    notify(`Updated ${reg.registrationRef} → ${status}`);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5">
        <h2 className="flex items-center gap-2 font-semibold text-white">
          <Upload className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
          <span>Import Approved Registrations (CSV / XLSX)</span>
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Expected columns: <code>registrationRef, teamId, teamName, institution, track, leaderEmail, leaderName, memberEmails</code>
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-slate-400">
          {registrations.length} registration record(s)
        </span>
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
      </div>

      <div className="space-y-2">
        {registrations.map((reg) => (
          <div
            key={reg.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4"
          >
            <div>
              <span className="font-mono text-[10px] text-[#00C8F5] uppercase">
                {reg.registrationRef} • {reg.teamId} • {reg.status}
              </span>
              <p className="font-semibold text-white">{reg.teamName}</p>
              <p className="text-xs text-slate-400">
                Leader: {reg.leaderEmail} • {reg.members.length} member(s)
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['confirmed', 'under_verification', 'waitlisted', 'rejected'] as RegistrationStatusType[]).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => void updateRegStatus(reg, st)}
                    className={`rounded border px-2 py-1 text-[11px] uppercase ${
                      reg.status === st
                        ? 'border-[#00C8F5] bg-[#0878F9]/25 text-white'
                        : 'border-slate-700 text-slate-300'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </button>
                ),
              )}
            </div>
          </div>
        ))}
      </div>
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

  const handleReviewCorrection = async (
    req: ProfileCorrectionRequest,
    approved: boolean,
  ) => {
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

      <div className="space-y-2">
        {teams.map((t) => (
          <div
            key={t.teamId}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs"
          >
            <div>
              <span className="font-mono text-[#00C8F5]">
                {t.teamId} • {t.trackSlug} • {t.checkedIn ? 'Checked In' : 'Not Checked In'}
              </span>
              <p className="text-sm font-semibold text-white">{t.teamName}</p>
              <p className="text-slate-400">
                Room: {t.venueRoom ?? 'Unassigned'} • Members: {t.memberUids.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                value={roomDrafts[t.teamId] ?? t.venueRoom ?? ''}
                onChange={(e) =>
                  setRoomDrafts((prev) => ({ ...prev, [t.teamId]: e.target.value }))
                }
                placeholder="Assign Room/Bay"
                className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-white"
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
                className="rounded border border-slate-700 px-2.5 py-1 text-white"
              >
                Save Room
              </button>
            </div>
          </div>
        ))}
      </div>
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
          <span>QR Pass Check-In Validation</span>
        </h2>
        <div className="flex flex-wrap gap-3">
          <input
            required
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Scan or paste opaque pass token (UNH27-...)"
            className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded bg-[#0878F9] px-4 py-2 text-xs font-semibold text-white"
          >
            Validate &amp; Check In
          </button>
        </div>
        <p className="text-xs text-slate-400">
          {cameraSupported
            ? 'Browser BarcodeDetector API available; paste or scan opaque pass token below.'
            : 'Camera BarcodeDetector unsupported in this browser; manual opaque-token entry active.'}
        </p>
        {resultMsg && <p className="text-xs text-[#00C8F5]">{resultMsg}</p>}
      </form>

      <div className="space-y-2">
        {teams.map((t) => (
          <div
            key={t.teamId}
            className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/40 p-4 text-xs"
          >
            <div>
              <span className="font-mono text-[#00C8F5]">{t.teamId}</span>
              <p className="font-semibold text-white">{t.teamName}</p>
            </div>
            <span
              className={`rounded px-2.5 py-1 font-mono uppercase ${
                t.checkedIn
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {t.checkedIn ? 'Checked In' : 'Pending Arrival'}
            </span>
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

  return (
    <div className="space-y-4">
      <h2 className="flex items-center gap-2 font-semibold text-white">
        <LifeBuoy className="h-4 w-4 text-[#00C8F5]" aria-hidden="true" />
        <span>Support Ticket Queue ({tickets.length})</span>
      </h2>
      {tickets.length === 0 ? (
        <p className="text-xs text-slate-400">No support tickets in queue.</p>
      ) : (
        tickets.map((t) => (
          <div
            key={t.id}
            className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[#00C8F5]">
                {t.ticketCode} • {t.category} • {t.status}
              </span>
              <span className="text-slate-400">{t.createdByEmail}</span>
            </div>
            <p className="text-sm font-semibold text-white">{t.subject}</p>
            <p className="text-slate-300">{t.description}</p>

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
