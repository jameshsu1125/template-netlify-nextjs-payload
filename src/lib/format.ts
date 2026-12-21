import { SITE } from '@/settings/site';

// 伺服器時區是 UTC，一定要指定時區
const timeZone = SITE.timeZone;
const date = new Intl.DateTimeFormat('zh-TW', { dateStyle: 'long', timeZone });
const weekday = new Intl.DateTimeFormat('zh-TW', { weekday: 'short', timeZone });
const time = new Intl.DateTimeFormat('zh-TW', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone,
});

const formatDateTime = (value: Date) =>
  `${date.format(value)}（${weekday.format(value)}）${time.format(value)}`;

/** 活動時間；同一天結束時只重複時刻 */
export const formatEventTime = (startAt: string, endAt?: string | null): string => {
  const start = new Date(startAt);
  if (!endAt) return formatDateTime(start);
  const end = new Date(endAt);
  const isSameDay = date.format(start) === date.format(end);
  return `${formatDateTime(start)} – ${isSameDay ? time.format(end) : formatDateTime(end)}`;
};

export const formatFileSize = (bytes: number): string =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** 網站時區當天 00:00 的時間點 */
export const getStartOfDay = (value: Date): Date => {
  const part = (options: Intl.DateTimeFormatOptions, type: Intl.DateTimeFormatPartTypes) =>
    new Intl.DateTimeFormat('en-US', { ...options, timeZone })
      .formatToParts(value)
      .find((item) => item.type === type)?.value ?? '';
  const day = [
    part({ year: 'numeric' }, 'year'),
    part({ month: '2-digit' }, 'month'),
    part({ day: '2-digit' }, 'day'),
  ].join('-');
  // GMT+08:00；時區是 UTC 時只有 GMT
  const offset = part({ timeZoneName: 'longOffset' }, 'timeZoneName').replace('GMT', '') || 'Z';
  return new Date(`${day}T00:00:00${offset}`);
};
