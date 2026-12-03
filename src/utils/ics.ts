import type { ScheduleItem } from '@/types/portal';

function toIcsUtcStamp(isoString: string): string | null {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function canExportScheduleItem(item: ScheduleItem): boolean {
  if (item.isConfirmed === false) return false;
  return (
    toIcsUtcStamp(item.startTimeIso) !== null &&
    toIcsUtcStamp(item.endTimeIso) !== null
  );
}

export function buildScheduleIcsContent(item: ScheduleItem): string | null {
  const start = toIcsUtcStamp(item.startTimeIso);
  const end = toIcsUtcStamp(item.endTimeIso);
  if (!start || !end) return null;

  const nowStamp = toIcsUtcStamp(new Date().toISOString()) ?? start;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UNHACKABLE 2027//KLH University//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${item.id}@unhackable2027.klh`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcsText(item.title)}`,
    item.location ? `LOCATION:${escapeIcsText(item.location)}` : '',
    item.description ? `DESCRIPTION:${escapeIcsText(item.description)}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return lines.join('\r\n');
}

export function downloadScheduleIcs(item: ScheduleItem): boolean {
  const ics = buildScheduleIcsContent(item);
  if (!ics) return false;

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return true;
}

export function downloadFullScheduleIcs(
  items: ScheduleItem[],
  filename = 'unhackable-2027-schedule.ics',
): boolean {
  const validItems = items.filter(canExportScheduleItem);
  if (validItems.length === 0) return false;

  const nowStamp = toIcsUtcStamp(new Date().toISOString()) ?? '20270123T000000Z';
  const eventBlocks = validItems.flatMap((item) => {
    const start = toIcsUtcStamp(item.startTimeIso)!;
    const end = toIcsUtcStamp(item.endTimeIso)!;
    return [
      'BEGIN:VEVENT',
      `UID:${item.id}@unhackable2027.klh`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${escapeIcsText(item.title)}`,
      item.location ? `LOCATION:${escapeIcsText(item.location)}` : '',
      item.description ? `DESCRIPTION:${escapeIcsText(item.description)}` : '',
      'END:VEVENT',
    ].filter(Boolean);
  });

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//UNHACKABLE 2027//KLH University//EN',
    'CALSCALE:GREGORIAN',
    ...eventBlocks,
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
  return true;
}
