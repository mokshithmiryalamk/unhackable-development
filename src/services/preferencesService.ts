const READ_NOTICES_KEY = 'unhackable_2027_read_notices_v1';
const ACK_NOTICES_KEY = 'unhackable_2027_ack_notices_v1';
const BOOKMARKS_KEY = 'unhackable_2027_bookmarked_schedule_v1';

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function writeStringArray(key: string, values: string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(Array.from(new Set(values))));
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

export const preferencesService = {
  getReadNoticeIds(): string[] {
    return readStringArray(READ_NOTICES_KEY);
  },

  markNoticeRead(id: string): string[] {
    const next = Array.from(new Set([...readStringArray(READ_NOTICES_KEY), id]));
    writeStringArray(READ_NOTICES_KEY, next);
    return next;
  },

  markAllNoticesRead(ids: string[]): string[] {
    const next = Array.from(new Set([...readStringArray(READ_NOTICES_KEY), ...ids]));
    writeStringArray(READ_NOTICES_KEY, next);
    return next;
  },

  getAcknowledgedNoticeIds(): string[] {
    return readStringArray(ACK_NOTICES_KEY);
  },

  acknowledgeNotice(id: string): string[] {
    const next = Array.from(new Set([...readStringArray(ACK_NOTICES_KEY), id]));
    writeStringArray(ACK_NOTICES_KEY, next);
    return next;
  },

  getBookmarkedScheduleIds(): string[] {
    return readStringArray(BOOKMARKS_KEY);
  },

  toggleScheduleBookmark(id: string): string[] {
    const current = readStringArray(BOOKMARKS_KEY);
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    writeStringArray(BOOKMARKS_KEY, next);
    return next;
  },
};
