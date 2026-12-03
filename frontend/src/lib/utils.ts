export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(' ');
}

export function formatDate(dateString: string | Date): string {
  if (!dateString) return '';
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return String(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatTime(timeString: string): string {
  if (!timeString) return '';
  return timeString;
}

export function formatDateTime(dateString: string | Date): string {
  if (!dateString) return '';
  const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
  if (isNaN(date.getTime())) return String(dateString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function truncate(text: string, maxLength: number = 60): string {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}

export function generateId(prefix: string = 'ID'): string {
  const randomPart = Math.random().toString(36).substring(2, 7).toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `${prefix}-${timePart}-${randomPart}`;
}

export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Parse a 12-hour ("01:00 PM") or 24-hour ("13:00") time string to minutes from midnight.
 */
export function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const trimmed = timeStr.trim().toUpperCase();
  const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/);
  if (amPmMatch) {
    let hours = parseInt(amPmMatch[1], 10);
    const mins = parseInt(amPmMatch[2], 10);
    const period = amPmMatch[3];
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + mins;
  }
  const h24Match = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (h24Match) {
    return parseInt(h24Match[1], 10) * 60 + parseInt(h24Match[2], 10);
  }
  return 0;
}

/**
 * Normalize any 12-hour or 24-hour time string into 24-hour "HH:MM" format.
 */
export function to24HourTime(timeStr: string): string {
  const mins = parseTimeToMinutes(timeStr);
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Normalize any 24-hour or 12-hour time string into 12-hour "hh:mm AM/PM" format.
 */
export function to12HourTime(timeStr: string): string {
  if (!timeStr) return '';
  const mins = parseTimeToMinutes(timeStr);
  const totalH = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const period = totalH >= 12 ? 'PM' : 'AM';
  const h12 = totalH % 12 === 0 ? 12 : totalH % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

export const DEMO_USER_EMAILS = ['admin@resourcehub.edu', 'alex.morgan@campus.edu'];

export function isDemoAccount(email?: string | null): boolean {
  if (!email) return false;
  return DEMO_USER_EMAILS.includes(email.trim().toLowerCase());
}

